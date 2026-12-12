import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import EMICalculator from './components/EMICalculator';
import EMIResults from './components/EMIResults';
import { calculateLoanEMI } from './utils/emiCalculator';

const INITIAL_VALUES = {
  loanAmount: '',
  interestRate: '',
  tenure: '',
  tenureUnit: 'years',
};

export default function App() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const handleFieldChange = (field, value) => {
    setValues((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleTenureUnitChange = (unit) => {
    setValues((prev) => ({
      ...prev,
      tenureUnit: unit,
    }));

    if (errors.tenure) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.tenure;
        return next;
      });
    }
  };

  const handleCalculate = () => {
    const outcome = calculateLoanEMI(values);
    if (!outcome.isValid) {
      setErrors(outcome.errors);
      setResult(null);

      const fieldIdMap = {
        loanAmount: 'loan-amount',
        interestRate: 'interest-rate',
        tenure: 'loan-tenure',
      };
      const firstErrorField = ['loanAmount', 'interestRate', 'tenure'].find(
        (key) => outcome.errors[key]
      );
      if (firstErrorField) {
        document.getElementById(fieldIdMap[firstErrorField])?.focus();
      }
      return;
    }

    setErrors({});
    setResult(outcome.result);
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setResult(null);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="container header-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
                <rect width="28" height="28" rx="8" fill="url(#cs-grad)" />
                <path
                  d="M9 9.5H18.5M9 13.5H16.5M12.5 9.5C14.8 9.5 16 10.7 16 12.6C16 14.6 14.5 15.8 12 15.8H9.8L16.2 21"
                  stroke="white"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <defs>
                  <linearGradient
                    id="cs-grad"
                    x1="2"
                    y1="2"
                    x2="26"
                    y2="26"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#1D4ED8" />
                    <stop offset="1" stopColor="#059669" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div>
              <h1 className="brand-title">Credit Samadhaan</h1>
              <p className="brand-subtitle">Loan EMI Calculator</p>
            </div>
          </div>

          <div className="header-badge">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>Accurate INR Financial Calculation</span>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          <div className="intro-banner">
            <h2 className="intro-heading">Plan your loan repayments with clarity</h2>
            <p className="intro-text">
              Calculate your exact Monthly EMI, Total Interest Payable, and Total
              Payment Amount in Indian Rupees before you borrow.
            </p>
          </div>

          <div className="dashboard-grid">
            <EMICalculator
              values={values}
              errors={errors}
              onFieldChange={handleFieldChange}
              onTenureUnitChange={handleTenureUnitChange}
              onSubmit={handleCalculate}
              onReset={handleReset}
            />
            <EMIResults result={result} />
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <div className="container footer-inner">
          <p>
            <strong>Credit Samadhaan</strong> — Loan EMI Calculator
          </p>
          <p className="footer-note">
            Formula: EMI = P × r × (1 + r)ⁿ / ((1 + r)ⁿ − 1)
          </p>
        </div>
      </footer>
    </div>
  );
}
