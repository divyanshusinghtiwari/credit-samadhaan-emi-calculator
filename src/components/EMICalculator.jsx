import { Calculator, RotateCcw, IndianRupee, Percent, CalendarClock, AlertCircle } from 'lucide-react';

/**
 * Loan input form component with inline validation, tenure unit toggle,
 * accessible labels, and keyboard-friendly controls.
 */
export default function EMICalculator({
  values,
  errors,
  onFieldChange,
  onTenureUnitChange,
  onSubmit,
  onReset,
}) {
  const handleFormSubmit = (event) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <section className="card calculator-card" aria-labelledby="calculator-heading">
      <div className="card-header">
        <div className="card-header-icon" aria-hidden="true">
          <Calculator size={20} strokeWidth={2.2} />
        </div>
        <div>
          <h2 id="calculator-heading" className="card-title">
            Loan Parameters
          </h2>
          <p className="card-subtitle">
            Enter your loan details to compute your monthly EMI
          </p>
        </div>
      </div>

      <form className="calculator-form" onSubmit={handleFormSubmit} noValidate>
        {/* Loan Amount */}
        <div className="form-group">
          <label htmlFor="loan-amount" className="form-label">
            Loan Amount (₹)
          </label>
          <div
            className={`input-wrapper ${errors.loanAmount ? 'input-wrapper-error' : ''}`}
          >
            <span className="input-affix input-prefix" aria-hidden="true">
              <IndianRupee size={16} strokeWidth={2.2} />
            </span>
            <input
              id="loan-amount"
              name="loanAmount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              className="form-input has-prefix"
              placeholder="e.g. 500000"
              value={values.loanAmount}
              onChange={(e) => onFieldChange('loanAmount', e.target.value)}
              aria-invalid={Boolean(errors.loanAmount)}
              aria-describedby={
                errors.loanAmount ? 'loan-amount-error' : 'loan-amount-hint'
              }
            />
          </div>
          {errors.loanAmount ? (
            <p id="loan-amount-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.loanAmount}</span>
            </p>
          ) : (
            <p id="loan-amount-hint" className="field-hint">
              Principal amount borrowed in Indian Rupees (INR)
            </p>
          )}
        </div>

        {/* Annual Interest Rate */}
        <div className="form-group">
          <label htmlFor="interest-rate" className="form-label">
            Annual Interest Rate (%)
          </label>
          <div
            className={`input-wrapper ${errors.interestRate ? 'input-wrapper-error' : ''}`}
          >
            <input
              id="interest-rate"
              name="interestRate"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              className="form-input has-suffix"
              placeholder="e.g. 8.5"
              value={values.interestRate}
              onChange={(e) => onFieldChange('interestRate', e.target.value)}
              aria-invalid={Boolean(errors.interestRate)}
              aria-describedby={
                errors.interestRate ? 'interest-rate-error' : 'interest-rate-hint'
              }
            />
            <span className="input-affix input-suffix" aria-hidden="true">
              <Percent size={16} strokeWidth={2.2} />
            </span>
          </div>
          {errors.interestRate ? (
            <p id="interest-rate-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.interestRate}</span>
            </p>
          ) : (
            <p id="interest-rate-hint" className="field-hint">
              Enter 0 for zero-interest / no-cost EMI loans
            </p>
          )}
        </div>

        {/* Loan Tenure */}
        <div className="form-group">
          <div className="label-row">
            <label htmlFor="loan-tenure" className="form-label">
              Loan Tenure
            </label>
            <div
              className="unit-toggle"
              role="group"
              aria-label="Loan tenure unit"
            >
              <button
                type="button"
                className={`unit-btn ${values.tenureUnit === 'years' ? 'unit-btn-active' : ''}`}
                aria-pressed={values.tenureUnit === 'years'}
                onClick={() => onTenureUnitChange('years')}
              >
                Years
              </button>
              <button
                type="button"
                className={`unit-btn ${values.tenureUnit === 'months' ? 'unit-btn-active' : ''}`}
                aria-pressed={values.tenureUnit === 'months'}
                onClick={() => onTenureUnitChange('months')}
              >
                Months
              </button>
            </div>
          </div>

          <div
            className={`input-wrapper ${errors.tenure ? 'input-wrapper-error' : ''}`}
          >
            <span className="input-affix input-prefix" aria-hidden="true">
              <CalendarClock size={16} strokeWidth={2.1} />
            </span>
            <input
              id="loan-tenure"
              name="tenure"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              className="form-input has-prefix has-text-suffix"
              placeholder={values.tenureUnit === 'years' ? 'e.g. 5' : 'e.g. 60'}
              value={values.tenure}
              onChange={(e) => onFieldChange('tenure', e.target.value)}
              aria-invalid={Boolean(errors.tenure)}
              aria-describedby={
                errors.tenure ? 'loan-tenure-error' : 'loan-tenure-hint'
              }
            />
            <span className="input-affix input-text-suffix" aria-hidden="true">
              {values.tenureUnit === 'years' ? 'Yrs' : 'Mos'}
            </span>
          </div>
          {errors.tenure ? (
            <p id="loan-tenure-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.tenure}</span>
            </p>
          ) : (
            <p id="loan-tenure-hint" className="field-hint">
              {values.tenureUnit === 'years'
                ? 'Duration in years (e.g. 5 years = 60 monthly installments)'
                : 'Total number of monthly installments (e.g. 60 months)'}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            <Calculator size={18} aria-hidden="true" />
            <span>Calculate EMI</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onReset}
          >
            <RotateCcw size={17} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </form>
    </section>
  );
}
