# Tip Calculator / Bill Splitter

A single-screen tip calculator and bill splitter. Live updates as you type — no calculate button.

## Run Locally

```bash
npm create vite@latest tip-calculator -- --template react
cd tip-calculator
# Copy TipCalculator.jsx into src/
# Replace App.jsx content with: import TipCalculator from './TipCalculator'; export default function App() { return <TipCalculator />; }
npm install
npm run dev
```

Open `http://localhost:5173`

## Features

- Bill amount in Rs (Pakistani Rupee)
- Tip presets: 10% / 15% / 20% + custom input
- People count with +/− stepper
- Live output: Total Tip, Grand Total, Per-Person share
- Inline validation (no alerts)
- Reset button
- Rounding policy: ceiling to 2 decimal places (group never underpays)
- Works on 360px mobile through 1440px desktop

## Rounding Policy

Per-person amount is rounded **up** to 2 decimal places using `Math.ceil(x * 100) / 100`. This guarantees the group collectively always covers the full bill + tip. The maximum overpayment is Rs 0.01 × (people − 1).
