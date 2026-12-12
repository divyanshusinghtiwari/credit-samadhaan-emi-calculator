# Credit Samadhaan – Loan EMI Calculator

A clean, accurate, and responsive **Loan EMI Calculator** built with React and Vite for the Credit Samadhaan Frontend Developer technical assessment. Designed with a modern fintech interface, strict financial validation, Indian Rupee (INR) formatting, and a visual Principal vs. Interest breakdown.

---

## Project Overview

**Credit Samadhaan – Loan EMI Calculator** enables borrowers to calculate their exact monthly Equated Monthly Installment (EMI), total interest payable, and total repayment amount before taking out a loan. All calculations run client-side with zero external APIs or backend dependencies.

---

## Features

- **Loan Input Controls**:
  - Loan Amount in Indian Rupees (`₹`)
  - Annual Interest Rate (`%`)
  - Loan Tenure with seamless **Years / Months** unit toggle
  - **Calculate EMI** and **Reset** actions
- **Accurate EMI & Zero-Interest Support**:
  - Standard reducing-balance EMI calculation
  - Dedicated `EMI = P / n` handling for `0%` (no-cost) interest loans
  - Locale-aware INR (`en-IN`) currency formatting (e.g., `₹5,00,000`, `₹10,258.27`)
- **Strict Inline Validation**:
  - Rejects empty, malformed, zero, or negative loan amounts
  - Rejects negative or non-numeric interest rates
  - Rejects zero, negative, or non-whole-month tenures
  - Prevents floating-point overflow errors on extreme inputs
- **Visual Repayment Breakdown**:
  - Prominent Monthly EMI hero display
  - Principal Loan Amount, Total Interest Payable, and Total Amount Payable cards
  - Responsive SVG Donut Chart illustrating the Principal vs. Interest split
- **Accessibility & Responsiveness**:
  - Semantic HTML, `aria-invalid`, `aria-describedby`, `role="alert"`, and `aria-live="polite"`
  - Keyboard-friendly form submission (`Enter` to calculate)
  - Responsive card-based layout across desktop, tablet, and mobile viewports

---

## Tech Stack

- **Frontend Framework**: React 19
- **Build Tool**: Vite 6
- **Language**: JavaScript (ES Modules)
- **Styling**: CSS3 (Custom Properties, Grid, Flexbox, responsive media queries)
- **Icons**: Lucide React
- **Testing**: Node.js built-in test runner (`node --test`)

---

## EMI Formula & Explanation

For a loan with a non-zero annual interest rate, the monthly EMI is calculated using the standard reducing-balance formula:

$$\text{EMI} = \frac{P \times r \times (1 + r)^n}{(1 + r)^n - 1}$$

Where:
- **$P$** = Principal loan amount (in `₹`)
- **$r$** = Monthly interest rate (`Annual Interest Rate / 12 / 100`)
- **$n$** = Total number of monthly installments (`Years × 12` or `Months`)

### Zero-Interest Case ($r = 0$)

When the annual interest rate is `0%`, the formula simplifies to equal principal installments:

$$\text{EMI} = \frac{P}{n}$$

### Derived Totals

- **Total Payment Amount** = $\text{EMI} \times n$ (equals $P$ when $r = 0$)
- **Total Interest Payable** = $\text{Total Payment Amount} - P$ ($₹0$ when $r = 0$)

---

## Project Structure

```text
credit-samadhaan-emi-calculator/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── tests/
│   └── emiCalculator.test.js
└── src/
    ├── components/
    │   ├── EMICalculator.jsx
    │   └── EMIResults.jsx
    ├── utils/
    │   └── emiCalculator.js
    ├── App.jsx
    ├── index.css
    └── main.jsx
```

---

## Installation Instructions

1. **Clone the repository** (or navigate into the project folder):

   ```bash
   git clone <repository-url>
   cd credit-samadhaan-emi-calculator
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

---

## How to Run Locally

- **Start the development server**:

  ```bash
  npm run dev
  ```

  Open the local URL shown in the terminal (typically `http://localhost:5173`) in your browser.

- **Run unit tests**:

  ```bash
  npm test
  ```

- **Create a production build**:

  ```bash
  npm run build
  ```

- **Preview the production build locally**:

  ```bash
  npm run preview
  ```

---

## Screenshots

The responsive UI can be previewed locally via `npm run dev` across desktop, tablet, and mobile viewports:

| View | Description | Preview |
| --- | --- | --- |
| Desktop Dashboard | Loan Parameters form alongside Repayment Summary & Donut Chart | _Run `npm run dev` to view_ |
| Validation State | Inline error messages for invalid or empty loan inputs | _Run `npm run dev` to view_ |
| Mobile Layout | Responsive single-column stacked layout | _Run `npm run dev` to view_ |
