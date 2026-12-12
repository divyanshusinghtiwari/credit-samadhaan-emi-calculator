import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLoanEMI,
  computeEMI,
  formatINR,
  validateEMIInputs,
} from '../src/utils/emiCalculator.js';

describe('Credit Samadhaan EMI Calculator Utilities', () => {
  it('calculates normal loan EMI, total interest, and total payment accurately (years)', () => {
    const outcome = calculateLoanEMI({
      loanAmount: '500000',
      interestRate: '8.5',
      tenure: '5',
      tenureUnit: 'years',
    });

    assert.equal(outcome.isValid, true);
    assert.deepEqual(outcome.errors, {});
    assert.ok(outcome.result);

    assert.equal(outcome.result.principal, 500000);
    assert.equal(outcome.result.totalMonths, 60);
    assert.equal(outcome.result.monthlyEmi, 10258.27);
    assert.equal(outcome.result.totalPayment, 615495.94);
    assert.equal(outcome.result.totalInterest, 115495.94);
    assert.equal(outcome.result.isZeroInterest, false);
    assert.equal(
      outcome.result.principalPercentage + outcome.result.interestPercentage,
      100
    );
  });

  it('calculates normal loan EMI accurately when tenure is given in months', () => {
    const outcome = calculateLoanEMI({
      loanAmount: '100000',
      interestRate: '12',
      tenure: '12',
      tenureUnit: 'months',
    });

    assert.equal(outcome.isValid, true);
    assert.equal(outcome.result.totalMonths, 12);
    assert.equal(outcome.result.monthlyEmi, 8884.88);
    assert.equal(outcome.result.totalPayment, 106618.55);
    assert.equal(outcome.result.totalInterest, 6618.55);
  });

  it('handles zero interest rate correctly using EMI = P / n', () => {
    const outcome = calculateLoanEMI({
      loanAmount: '120000',
      interestRate: '0',
      tenure: '12',
      tenureUnit: 'months',
    });

    assert.equal(outcome.isValid, true);
    assert.equal(outcome.result.monthlyEmi, 10000);
    assert.equal(outcome.result.totalInterest, 0);
    assert.equal(outcome.result.totalPayment, 120000);
    assert.equal(outcome.result.principalPercentage, 100);
    assert.equal(outcome.result.interestPercentage, 0);
    assert.equal(outcome.result.isZeroInterest, true);

    const fractionalZero = computeEMI(10000, 0, 3);
    assert.equal(fractionalZero.monthlyEmi, 3333.33);
    assert.equal(fractionalZero.totalInterest, 0);
    assert.equal(fractionalZero.totalPayment, 10000);
  });

  it('rejects empty, non-numeric, zero, and negative loan amounts', () => {
    for (const badAmount of ['', '   ', 'abc', '0', '-50000']) {
      const outcome = validateEMIInputs({
        loanAmount: badAmount,
        interestRate: '9',
        tenure: '5',
        tenureUnit: 'years',
      });

      assert.equal(outcome.isValid, false);
      assert.ok(outcome.errors.loanAmount);
    }
  });

  it('rejects empty, non-numeric, and negative interest rates', () => {
    for (const badRate of ['', 'abc', '-0.5', '-10']) {
      const outcome = validateEMIInputs({
        loanAmount: '500000',
        interestRate: badRate,
        tenure: '5',
        tenureUnit: 'years',
      });

      assert.equal(outcome.isValid, false);
      assert.ok(outcome.errors.interestRate);
    }
  });

  it('rejects empty, zero, negative, and non-whole-month tenures', () => {
    const cases = [
      { tenure: '', tenureUnit: 'years' },
      { tenure: '0', tenureUnit: 'years' },
      { tenure: '-3', tenureUnit: 'months' },
      { tenure: 'abc', tenureUnit: 'months' },
      { tenure: '12.5', tenureUnit: 'months' },
      { tenure: '0.01', tenureUnit: 'years' },
    ];

    for (const testCase of cases) {
      const outcome = validateEMIInputs({
        loanAmount: '500000',
        interestRate: '8.5',
        ...testCase,
      });

      assert.equal(outcome.isValid, false);
      assert.ok(outcome.errors.tenure);
    }
  });

  it('supports fractional years that convert cleanly to whole months', () => {
    const outcome = calculateLoanEMI({
      loanAmount: '240000',
      interestRate: '0',
      tenure: '1.5',
      tenureUnit: 'years',
    });

    assert.equal(outcome.isValid, true);
    assert.equal(outcome.result.totalMonths, 18);
  });

  it('formats currency values in Indian Rupees (INR)', () => {
    assert.equal(formatINR(500000), '₹5,00,000');
    assert.equal(formatINR(10258.27), '₹10,258.27');
    assert.equal(formatINR(0), '₹0');
  });

  it('handles edge cases: malformed commas, sub-paisa principal, tiny positive rates, and overflow', () => {
    for (const malformed of ['5,,000', ',500', '500,', '5.,00']) {
      const outcome = validateEMIInputs({
        loanAmount: malformed,
        interestRate: '8.5',
        tenure: '5',
        tenureUnit: 'years',
      });
      assert.equal(outcome.isValid, false);
      assert.ok(outcome.errors.loanAmount);
    }

    const subPaisa = validateEMIInputs({
      loanAmount: '0.001',
      interestRate: '8.5',
      tenure: '5',
      tenureUnit: 'years',
    });
    assert.equal(subPaisa.isValid, false);
    assert.ok(subPaisa.errors.loanAmount);

    const tinyRate = calculateLoanEMI({
      loanAmount: '120000',
      interestRate: '0.000000000000001',
      tenure: '12',
      tenureUnit: 'months',
    });
    assert.equal(tinyRate.isValid, true);
    assert.equal(tinyRate.result.monthlyEmi, 10000);
    assert.equal(tinyRate.result.totalInterest, 0);

    const overflow = validateEMIInputs({
      loanAmount: '500000',
      interestRate: '10000',
      tenure: '1000',
      tenureUnit: 'years',
    });
    assert.equal(overflow.isValid, false);
    assert.ok(overflow.errors.interestRate);
  });
});
