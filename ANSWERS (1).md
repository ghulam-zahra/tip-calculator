# ANSWERS.md

## 1. How to Run

This is a single React component (JSX). To run locally:

```bash
# Using Vite (recommended)
npm create vite@latest tip-calculator -- --template react
cd tip-calculator
# Replace src/App.jsx with TipCalculator.jsx content
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

No external dependencies beyond React itself (Google Fonts loaded via CSS @import).

---

## 2. Stack & Design Choices

**Stack:** React (Vite) — single JSX file, no component library, no state management library. Chosen because React's declarative re-renders make "live as you type" trivially correct — every keystroke triggers a re-render and all derived values recalculate in one pass. No `useEffect` needed for the core logic.

**Decision 1 — Output panel as a status indicator:**  
The output card changes its border and background color based on whether all inputs are valid. When inputs are incomplete or invalid, it shows muted colors and "—" dashes. When everything is valid, it glows amber. This gives the user instant visual confirmation that the app is "ready" without any button click. The per-person amount is 40px — taking roughly 40% of the output panel height — because that's the number users actually care about; it should be unmissable.

**Decision 2 — Tip preset buttons as a 4-column grid (not tabs or a slider):**  
Preset tip buttons (10% / 15% / 20% / Custom) sit in a uniform grid so the active state (amber border + tint) is spatially meaningful — you can glance and see which is selected without reading the label. A slider would require precise finger control on mobile. Tabs would waste vertical space. The grid also makes "Custom" feel like an equal peer, not an afterthought.

---

## 3. Responsive & Accessibility

**Responsive behaviour:**  
- On 360px phones: the two-column result grid (Total Tip / Grand Total) collapses to one column via a `@media (max-width: 480px)` rule. The output panel is always above the fold. The per-person number uses `clamp(28px, 6vw, 40px)` so it scales smoothly without overflow.  
- On 1440px laptops: the card is capped at `max-width: 520px` and centred — the design doesn't stretch awkwardly.

**Accessibility handled:** Full keyboard navigation is supported. Tab order flows naturally: Bill → tip presets (clickable with Enter/Space as buttons) → Custom tip input → people stepper → reset. The `−` and `+` stepper buttons are real `<button>` elements so screen readers announce them. All error messages are rendered as `<p>` tags adjacent to their input, so a screen reader reading linearly will encounter the error immediately after the field.

**Accessibility skipped:** I did not add explicit `aria-live` regions for the output values. A screen reader user navigating by Tab will not hear the result update automatically as they type — they'd need to Tab to the output area. Given the 24-hour constraint, I prioritised visual UX and keyboard nav over screen-reader live announcements. With another day, I'd wrap the result panel in `aria-live="polite"`.

---

## 4. AI Usage

**Tool used:** Claude (claude.ai)

| Where | What I asked | What it gave me | What I changed |
|---|---|---|---|
| Initial scaffold | "Build a tip calculator React component matching these requirements" | Full JSX with all inputs and outputs | Changed the layout from a two-column side-by-side card layout to a stacked single-column card layout, because on mobile the side-by-side input/output split caused the result to scroll off screen |
| Rounding logic | "How should I round per-person amounts?" | Suggested `Math.round` to nearest cent | Switched to `Math.ceil` (ceiling) so the group always pays at least the full bill+tip; I documented this as the explicit rounding policy |
| Stepper buttons | AI rendered them as `<input type="number">` with native spinners | Native spinners are tiny on mobile | Replaced with explicit `−` / `+` buttons flanking the input, which are much easier to tap |

---

## 5. Honest Gap

The custom tip input loses its validation state when you switch away to a preset and then back to Custom — the previous error clears even if the value is still invalid until you type again. With another day, I'd lift validation into a single `validate()` function called on every render (derived state rather than event-driven state), so the error is always in sync with the current value regardless of how the user navigated.
