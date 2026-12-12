/**
 * Round a numeric value to 2 decimal places using standard half-up behavior.
 * Normalizes -0 to 0 to avoid negative zero display artifacts.
 *
 * @param {number} value
 * @returns {number}
 */
export function roundToTwoDecimals(value) {
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Strictly parse a numeric input from a string or number.
 * Returns null for empty inputs and NaN for malformed strings.
 *
 * @param {string|number} rawValue
 * @returns {number|null}
 */
export function parseNumericInput(rawValue) {
  if (rawValue === null || rawValue === undefined) {
    return null;
  }

  if (typeof rawValue === 'number') {
    return Number.isFinite(rawValue) ? rawValue : NaN;
  }

  if (typeof rawValue !== 'string') {
    return NaN;
  }

  const trimmed = rawValue.trim();
  if (trimmed === '') {
    return null;
  }

  // Allow valid comma-grouped digits (e.g. 5,00,000 or 500,000) while rejecting malformed commas or letters
  if (/,{2,}|^,|,$|\.,|,\./.test(trimmed)) {
    return NaN;
  }

  const withoutCommas = trimmed.replace(/,/g, '');
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(withoutCommas)) {
    return NaN;
  }

  const parsed = Number(withoutCommas);
  return Number.isFinite(parsed) ? parsed : NaN;
}

/**
 * Format a numeric value in Indian Rupees (INR) using the en-IN locale.
 *
 * @param {number} amount
 * @returns {string}
 */
export function formatINR(amount) {
  const safeAmount = Number.isFinite(amount) ? (Object.is(amount, -0) ? 0 : amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

/**
 * Validate loan calculator inputs before performing EMI calculation.
 *
 * @param {object} inputs
 * @param {string|number} inputs.loanAmount
 * @param {string|number} inputs.interestRate
 * @param {string|number} inputs.tenure
 * @param {'years'|'months'} [inputs.tenureUnit='years']
 * @returns {{ isValid: boolean, errors: object, parsed: { principal: number, annualRate: number, totalMonths: number, tenureUnit: 'years'|'months' } | null }}
 */
export function validateEMIInputs({
  loanAmount,
  interestRate,
  tenure,
  tenureUnit = 'years',
}) {
  const errors = {};

  const parsedAmount = parseNumericInput(loanAmount);
  if (parsedAmount === null) {
    errors.loanAmount = 'Loan amount is required.';
  } else if (Number.isNaN(parsedAmount)) {
    errors.loanAmount = 'Please enter a valid numeric loan amount.';
  } else if (parsedAmount <= 0) {
    errors.loanAmount = 'Loan amount must be greater than zero.';
  } else if (roundToTwoDecimals(parsedAmount) <= 0) {
    errors.loanAmount = 'Loan amount must be at least ₹0.01.';
  }

  const parsedRate = parseNumericInput(interestRate);
  if (parsedRate === null) {
    errors.interestRate = 'Annual interest rate is required.';
  } else if (Number.isNaN(parsedRate)) {
    errors.interestRate = 'Please enter a valid numeric interest rate.';
  } else if (parsedRate < 0) {
    errors.interestRate = 'Interest rate cannot be negative.';
  }

  const normalizedUnit = tenureUnit === 'months' ? 'months' : 'years';
  const parsedTenure = parseNumericInput(tenure);
  let totalMonths = 0;

  if (parsedTenure === null) {
    errors.tenure = 'Loan tenure is required.';
  } else if (Number.isNaN(parsedTenure)) {
    errors.tenure = 'Please enter a valid numeric loan tenure.';
  } else if (parsedTenure <= 0) {
    errors.tenure = 'Loan tenure must be greater than zero.';
  } else {
    const rawMonths = normalizedUnit === 'years' ? parsedTenure * 12 : parsedTenure;
    const roundedMonths = Math.round(rawMonths);

    if (Math.abs(rawMonths - roundedMonths) > 1e-6) {
      errors.tenure =
        normalizedUnit === 'months'
          ? 'Tenure in months must be a whole number.'
          : 'Tenure must correspond to a whole number of months.';
    } else if (roundedMonths < 1) {
      errors.tenure = 'Loan tenure must be at least 1 month.';
    } else {
      totalMonths = roundedMonths;
    }
  }

  // Guard against floating-point overflow for extreme rate/tenure combinations
  if (Object.keys(errors).length === 0 && parsedRate > 0) {
    const monthlyRate = parsedRate / 12 / 100;
    const compoundMinusOne = Math.expm1(totalMonths * Math.log1p(monthlyRate));

    if (compoundMinusOne > 0) {
      const rawEmi =
        (parsedAmount * monthlyRate * (1 + compoundMinusOne)) / compoundMinusOne;
      if (!Number.isFinite(compoundMinusOne) || !Number.isFinite(rawEmi)) {
        errors.interestRate = 'Interest rate and tenure combination exceeds calculable range.';
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return {
      isValid: false,
      errors,
      parsed: null,
    };
  }

  return {
    isValid: true,
    errors: {},
    parsed: {
      principal: roundToTwoDecimals(parsedAmount),
      annualRate: parsedRate,
      totalMonths,
      tenureUnit: normalizedUnit,
    },
  };
}

/**
 * Compute EMI, total interest payable, total payment amount, and breakdown percentages
 * from validated numeric inputs.
 *
 * Formula:
 * - Standard (r > 0): EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * - Zero interest (r === 0): EMI = P / n
 *
 * @param {number} principal
 * @param {number} annualRate
 * @param {number} totalMonths
 * @returns {{
 *   principal: number,
 *   annualRate: number,
 *   totalMonths: number,
 *   monthlyEmi: number,
 *   totalInterest: number,
 *   totalPayment: number,
 *   principalPercentage: number,
 *   interestPercentage: number,
 *   isZeroInterest: boolean
 * }}
 */
export function computeEMI(principal, annualRate, totalMonths) {
  const P = roundToTwoDecimals(principal);
  const n = totalMonths;
  const r = annualRate / 12 / 100;

  if (annualRate === 0 || r === 0) {
    const monthlyEmi = roundToTwoDecimals(P / n);
    return {
      principal: P,
      annualRate: 0,
      totalMonths: n,
      monthlyEmi,
      totalInterest: 0,
      totalPayment: P,
      principalPercentage: 100,
      interestPercentage: 0,
      isZeroInterest: true,
    };
  }

  const compoundMinusOne = Math.expm1(n * Math.log1p(r));
  if (compoundMinusOne === 0) {
    const monthlyEmi = roundToTwoDecimals(P / n);
    return {
      principal: P,
      annualRate,
      totalMonths: n,
      monthlyEmi,
      totalInterest: 0,
      totalPayment: P,
      principalPercentage: 100,
      interestPercentage: 0,
      isZeroInterest: false,
    };
  }

  const rawEmi = (P * r * (1 + compoundMinusOne)) / compoundMinusOne;
  const rawTotalPayment = rawEmi * n;

  const monthlyEmi = roundToTwoDecimals(rawEmi);
  const totalPayment = roundToTwoDecimals(rawTotalPayment);
  const totalInterest = roundToTwoDecimals(Math.max(0, totalPayment - P));

  const principalPercentage = totalPayment > 0 ? roundToTwoDecimals((P / totalPayment) * 100) : 100;
  const interestPercentage = totalPayment > 0 ? roundToTwoDecimals(100 - principalPercentage) : 0;

  return {
    principal: P,
    annualRate,
    totalMonths: n,
    monthlyEmi,
    totalInterest,
    totalPayment,
    principalPercentage,
    interestPercentage,
    isZeroInterest: false,
  };
}

/**
 * Validate raw form inputs and compute EMI results in a single call.
 *
 * @param {object} inputs
 * @returns {{ isValid: boolean, errors: object, result: object|null }}
 */
export function calculateLoanEMI(inputs) {
  const validation = validateEMIInputs(inputs);
  if (!validation.isValid) {
    return {
      isValid: false,
      errors: validation.errors,
      result: null,
    };
  }

  const { principal, annualRate, totalMonths } = validation.parsed;
  const result = computeEMI(principal, annualRate, totalMonths);

  return {
    isValid: true,
    errors: {},
    result,
  };
}
