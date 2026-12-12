import { PieChart, IndianRupee, CheckCircle2, Wallet, TrendingUp } from 'lucide-react';
import { formatINR } from '../utils/emiCalculator';

/**
 * SVG donut chart visualizing the split between Principal Loan Amount
 * and Total Interest Payable.
 */
function PrincipalInterestDonut({ principalPercentage, interestPercentage }) {
  const size = 160;
  const strokeWidth = 20;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const safePrincipalPct = Math.min(100, Math.max(0, principalPercentage));
  const principalLength = (safePrincipalPct / 100) * circumference;
  const interestLength = Math.max(0, circumference - principalLength);

  return (
    <div className="donut-wrapper">
      <svg
        className="donut-svg"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`Payment breakdown: ${safePrincipalPct}% Principal and ${interestPercentage}% Interest`}
      >
        {/* Base track */}
        <circle
          className="donut-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          strokeWidth={strokeWidth}
        />

        {/* Total Interest segment (Green) */}
        {interestLength > 0 && (
          <circle
            className="donut-segment-interest"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={`${interestLength} ${circumference}`}
            strokeDashoffset={-principalLength}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}

        {/* Principal segment (Blue) */}
        {principalLength > 0 && (
          <circle
            className="donut-segment-principal"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={`${principalLength} ${circumference}`}
            strokeDashoffset={0}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </svg>

      <div className="donut-center" aria-hidden="true">
        <span className="donut-center-value">{safePrincipalPct}%</span>
        <span className="donut-center-label">Principal</span>
      </div>
    </div>
  );
}

/**
 * Results panel displaying Monthly EMI, breakdown metrics, and
 * Principal vs Interest donut chart.
 */
export default function EMIResults({ result }) {
  if (!result) {
    return (
      <section
        className="card results-card results-empty-card"
        aria-labelledby="results-heading"
        aria-live="polite"
      >
        <div className="empty-state">
          <div className="empty-icon-ring" aria-hidden="true">
            <PieChart size={30} strokeWidth={1.9} />
          </div>
          <h2 id="results-heading" className="empty-title">
            EMI Repayment Summary
          </h2>
          <p className="empty-description">
            Enter your loan amount, annual interest rate, and tenure, then click{' '}
            <strong>Calculate EMI</strong> to view your monthly installment and
            principal vs. interest breakdown.
          </p>

          <div className="empty-preview-grid" aria-hidden="true">
            <div className="empty-preview-item">
              <span className="empty-preview-label">Monthly EMI</span>
              <span className="empty-preview-dash">—</span>
            </div>
            <div className="empty-preview-item">
              <span className="empty-preview-label">Total Interest</span>
              <span className="empty-preview-dash">—</span>
            </div>
            <div className="empty-preview-item">
              <span className="empty-preview-label">Total Payment</span>
              <span className="empty-preview-dash">—</span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const tenureLabel = `${result.totalMonths} ${
    result.totalMonths === 1 ? 'Month' : 'Months'
  }`;

  return (
    <section
      className="card results-card"
      aria-labelledby="results-heading"
      aria-live="polite"
    >
      <div className="results-header">
        <div>
          <h2 id="results-heading" className="card-title">
            Repayment Summary
          </h2>
          <p className="card-subtitle">
            {tenureLabel} at {result.annualRate}% p.a.
          </p>
        </div>
        {result.isZeroInterest ? (
          <span className="status-badge status-badge-green">
            <CheckCircle2 size={14} aria-hidden="true" />
            <span>0% Interest</span>
          </span>
        ) : (
          <span className="status-badge status-badge-blue">
            <TrendingUp size={14} aria-hidden="true" />
            <span>{tenureLabel}</span>
          </span>
        )}
      </div>

      {/* Prominent Monthly EMI Hero */}
      <div className="emi-hero">
        <div className="emi-hero-top">
          <span className="emi-hero-label">Monthly EMI</span>
          <span className="emi-hero-icon" aria-hidden="true">
            <IndianRupee size={16} strokeWidth={2.4} />
          </span>
        </div>
        <div className="emi-hero-value" data-testid="monthly-emi">
          {formatINR(result.monthlyEmi)}
        </div>
        <p className="emi-hero-caption">
          Estimated monthly installment across {tenureLabel.toLowerCase()}
        </p>
      </div>

      {/* Donut Chart + Legend Breakdown */}
      <div className="breakdown-layout">
        <PrincipalInterestDonut
          principalPercentage={result.principalPercentage}
          interestPercentage={result.interestPercentage}
        />

        <div className="breakdown-legend">
          <div className="legend-item">
            <div className="legend-label-group">
              <span className="legend-dot legend-dot-blue" aria-hidden="true" />
              <span className="legend-label">Principal Loan Amount</span>
            </div>
            <div className="legend-values">
              <span className="legend-amount" data-testid="principal-amount">
                {formatINR(result.principal)}
              </span>
              <span className="legend-pct">{result.principalPercentage}%</span>
            </div>
          </div>

          <div className="legend-item">
            <div className="legend-label-group">
              <span className="legend-dot legend-dot-green" aria-hidden="true" />
              <span className="legend-label">Total Interest Payable</span>
            </div>
            <div className="legend-values">
              <span className="legend-amount" data-testid="total-interest">
                {formatINR(result.totalInterest)}
              </span>
              <span className="legend-pct">{result.interestPercentage}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Total Amount Payable Card */}
      <div className="total-payment-bar">
        <div className="total-payment-label-wrap">
          <Wallet size={18} className="total-payment-icon" aria-hidden="true" />
          <div>
            <span className="total-payment-label">Total Amount Payable</span>
            <span className="total-payment-sub">Principal + Total Interest</span>
          </div>
        </div>
        <span className="total-payment-value" data-testid="total-payment">
          {formatINR(result.totalPayment)}
        </span>
      </div>
    </section>
  );
}
