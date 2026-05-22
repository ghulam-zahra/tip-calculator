import { useState, useCallback, useRef } from "react";

const PRESET_TIPS = [10, 15, 20];

function ceilTo2(n) {
  return Math.ceil(n * 100) / 100;
}

function fmt(n) {
  return n.toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function TipCalculator() {
  const [bill, setBill] = useState("");
  const [tipPreset, setTipPreset] = useState(15);
  const [customTip, setCustomTip] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [people, setPeople] = useState("1");
  const [billError, setBillError] = useState("");
  const [tipError, setTipError] = useState("");
  const [peopleError, setPeopleError] = useState("");
  const customRef = useRef(null);

  const effectiveTip = isCustom ? parseFloat(customTip) : tipPreset;

  const billVal = parseFloat(bill);
  const peopleVal = parseInt(people, 10);
  const tipVal = effectiveTip;

  const billOk = bill !== "" && !isNaN(billVal) && billVal > 0;
  const tipOk = !isNaN(tipVal) && tipVal >= 0 && tipVal <= 100;
  const peopleOk = people !== "" && !isNaN(peopleVal) && peopleVal >= 1 && Number.isInteger(peopleVal);

  let totalTip = 0, grandTotal = 0, perPerson = 0;
  if (billOk && tipOk && peopleOk) {
    totalTip = billVal * (tipVal / 100);
    grandTotal = billVal + totalTip;
    perPerson = ceilTo2(grandTotal / peopleVal);
  }

  const validateBill = (val) => {
    if (val === "") { setBillError(""); return; }
    const n = parseFloat(val);
    if (isNaN(n) || n <= 0) setBillError("Enter a positive number");
    else setBillError("");
  };

  const validateTip = (val) => {
    if (val === "") { setTipError(""); return; }
    const n = parseFloat(val);
    if (isNaN(n) || n < 0) setTipError("Tip must be ≥ 0%");
    else if (n > 100) setTipError("Tip must be ≤ 100%");
    else setTipError("");
  };

  const validatePeople = (val) => {
    if (val === "") { setPeopleError(""); return; }
    const n = parseFloat(val);
    if (!Number.isInteger(n) || n < 1) setPeopleError("Must be a whole number ≥ 1");
    else setPeopleError("");
  };

  const handleReset = () => {
    setBill(""); setTipPreset(15); setCustomTip(""); setIsCustom(false);
    setPeople("1"); setBillError(""); setTipError(""); setPeopleError("");
  };

  const selectPreset = (p) => { setTipPreset(p); setIsCustom(false); setTipError(""); };
  const selectCustom = () => {
    setIsCustom(true);
    setTimeout(() => customRef.current?.focus(), 0);
  };

  const allValid = billOk && tipOk && peopleOk && !billError && !tipError && !peopleError;

  return (
    <div style={{
      minHeight: "100vh", background: "linear-gradient(135deg, #0f1117 0%, #1a1f2e 50%, #0f1117 100%)",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      padding: "24px 16px", fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      boxSizing: "border-box",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        ::placeholder { color: #4a5568; }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
        .tip-btn { transition: all 0.18s ease; }
        .tip-btn:hover { transform: translateY(-1px); }
        .output-card { transition: opacity 0.25s ease, transform 0.25s ease; }
        .result-num { font-family: 'DM Mono', monospace; }
        @keyframes fadeIn { from { opacity:0; transform: translateY(6px); } to { opacity:1; transform: translateY(0); } }
        .fade-in { animation: fadeIn 0.3s ease forwards; }
        @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-4px)} 75%{transform:translateX(4px)} }
        .shake { animation: shake 0.25s ease; }
        @media (max-width: 480px) {
          .card { padding: 24px 18px !important; }
          .grid2 { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div style={{ fontSize: 13, letterSpacing: "0.2em", color: "#f6ad55", textTransform: "uppercase", fontWeight: 600, marginBottom: 8 }}>
          Bill Splitter
        </div>
        <h1 style={{ margin: 0, fontSize: "clamp(28px, 5vw, 40px)", fontWeight: 600, color: "#fff", letterSpacing: "-0.02em" }}>
          Tip Calculator
        </h1>
      </div>

      <div style={{ width: "100%", maxWidth: 520, display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Input Card */}
        <div className="card" style={{
          background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 20, padding: "32px 28px", backdropFilter: "blur(10px)",
        }}>
          {/* Bill Amount */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#a0aec0", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>
              Bill Amount
            </label>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#f6ad55", fontWeight: 600, fontSize: 16, fontFamily: "'DM Mono', monospace" }}>
                Rs
              </span>
              <input
                type="number"
                inputMode="decimal"
                placeholder="0.00"
                value={bill}
                onChange={e => { setBill(e.target.value); validateBill(e.target.value); }}
                onBlur={e => validateBill(e.target.value)}
                style={{
                  width: "100%", padding: "14px 16px 14px 44px",
                  background: billError ? "rgba(245,101,101,0.08)" : "rgba(255,255,255,0.06)",
                  border: `1.5px solid ${billError ? "#fc8181" : "rgba(255,255,255,0.1)"}`,
                  borderRadius: 12, color: "#fff", fontSize: 18, fontFamily: "'DM Mono', monospace",
                  outline: "none", transition: "border-color 0.2s",
                }}
                onFocus={e => e.target.style.borderColor = "#f6ad55"}
                onBlurCapture={e => { if (!billError) e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
              />
            </div>
            {billError && <p className="fade-in" style={{ margin: "6px 0 0 4px", fontSize: 12, color: "#fc8181", fontWeight: 500 }}>⚠ {billError}</p>}
          </div>

          {/* Tip Percentage */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#a0aec0", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>
              Tip %
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8, marginBottom: isCustom ? 10 : 0 }}>
              {PRESET_TIPS.map(p => (
                <button
                  key={p}
                  className="tip-btn"
                  onClick={() => selectPreset(p)}
                  style={{
                    padding: "12px 0", borderRadius: 12, border: "1.5px solid",
                    borderColor: (!isCustom && tipPreset === p) ? "#f6ad55" : "rgba(255,255,255,0.1)",
                    background: (!isCustom && tipPreset === p) ? "rgba(246,173,85,0.15)" : "rgba(255,255,255,0.04)",
                    color: (!isCustom && tipPreset === p) ? "#f6ad55" : "#718096",
                    fontWeight: 600, fontSize: 15, cursor: "pointer", fontFamily: "'DM Mono', monospace",
                    transition: "all 0.18s ease",
                  }}
                >{p}%</button>
              ))}
              <button
                className="tip-btn"
                onClick={selectCustom}
                style={{
                  padding: "12px 0", borderRadius: 12, border: "1.5px solid",
                  borderColor: isCustom ? "#f6ad55" : "rgba(255,255,255,0.1)",
                  background: isCustom ? "rgba(246,173,85,0.15)" : "rgba(255,255,255,0.04)",
                  color: isCustom ? "#f6ad55" : "#718096",
                  fontWeight: 600, fontSize: 13, cursor: "pointer",
                  transition: "all 0.18s ease",
                }}
              >Custom</button>
            </div>
            {isCustom && (
              <div className="fade-in" style={{ position: "relative" }}>
                <input
                  ref={customRef}
                  type="number"
                  inputMode="decimal"
                  placeholder="e.g. 12"
                  value={customTip}
                  onChange={e => { setCustomTip(e.target.value); validateTip(e.target.value); }}
                  style={{
                    width: "100%", padding: "12px 40px 12px 16px",
                    background: tipError ? "rgba(245,101,101,0.08)" : "rgba(255,255,255,0.06)",
                    border: `1.5px solid ${tipError ? "#fc8181" : "#f6ad55"}`,
                    borderRadius: 12, color: "#fff", fontSize: 16, fontFamily: "'DM Mono', monospace",
                    outline: "none",
                  }}
                />
                <span style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", color: "#f6ad55", fontWeight: 600 }}>%</span>
              </div>
            )}
            {tipError && <p className="fade-in" style={{ margin: "6px 0 0 4px", fontSize: 12, color: "#fc8181", fontWeight: 500 }}>⚠ {tipError}</p>}
          </div>

          {/* Number of People */}
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#a0aec0", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>
              Number of People
            </label>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button onClick={() => {
                const n = Math.max(1, (parseInt(people) || 1) - 1);
                setPeople(String(n)); validatePeople(String(n));
              }} style={{
                width: 44, height: 44, borderRadius: 10, border: "1.5px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.04)", color: "#a0aec0", fontSize: 22, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s",
                flexShrink: 0,
              }}>−</button>
              <div style={{ flex: 1, position: "relative" }}>
                <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 18 }}>👥</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={people}
                  onChange={e => { setPeople(e.target.value); validatePeople(e.target.value); }}
                  onBlur={e => validatePeople(e.target.value)}
                  style={{
                    width: "100%", padding: "12px 16px 12px 42px",
                    background: peopleError ? "rgba(245,101,101,0.08)" : "rgba(255,255,255,0.06)",
                    border: `1.5px solid ${peopleError ? "#fc8181" : "rgba(255,255,255,0.1)"}`,
                    borderRadius: 10, color: "#fff", fontSize: 17, fontFamily: "'DM Mono', monospace",
                    outline: "none", textAlign: "center",
                  }}
                />
              </div>
              <button onClick={() => {
                const n = (parseInt(people) || 0) + 1;
                setPeople(String(n)); validatePeople(String(n));
              }} style={{
                width: 44, height: 44, borderRadius: 10, border: "1.5px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.04)", color: "#a0aec0", fontSize: 22, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s",
                flexShrink: 0,
              }}>+</button>
            </div>
            {peopleError && <p className="fade-in" style={{ margin: "6px 0 0 4px", fontSize: 12, color: "#fc8181", fontWeight: 500 }}>⚠ {peopleError}</p>}
          </div>
        </div>

        {/* Output Card */}
        <div className="card" style={{
          background: allValid ? "rgba(246,173,85,0.07)" : "rgba(255,255,255,0.02)",
          border: `1.5px solid ${allValid ? "rgba(246,173,85,0.25)" : "rgba(255,255,255,0.05)"}`,
          borderRadius: 20, padding: "28px 28px", transition: "all 0.3s ease",
        }}>
          <div className="grid2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
            <ResultRow label="Total Tip" value={allValid ? `Rs ${fmt(totalTip)}` : "—"} />
            <ResultRow label="Grand Total" value={allValid ? `Rs ${fmt(grandTotal)}` : "—"} />
          </div>
          <div style={{
            background: allValid ? "rgba(246,173,85,0.12)" : "rgba(255,255,255,0.03)",
            borderRadius: 14, padding: "20px 24px", textAlign: "center",
            border: `1px solid ${allValid ? "rgba(246,173,85,0.2)" : "transparent"}`,
            transition: "all 0.3s ease",
          }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "#718096", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 6 }}>
              Per Person
            </div>
            <div className="result-num" style={{
              fontSize: "clamp(28px, 6vw, 40px)", fontWeight: 500,
              color: allValid ? "#f6ad55" : "#4a5568", transition: "color 0.3s",
            }}>
              {allValid ? `Rs ${fmt(perPerson)}` : "Rs —"}
            </div>
            {allValid && peopleVal > 1 && (
              <div className="fade-in" style={{ fontSize: 11, color: "#718096", marginTop: 4 }}>
                rounded up so group never underpays
              </div>
            )}
          </div>
        </div>

        {/* Reset Button */}
        <button
          onClick={handleReset}
          style={{
            width: "100%", padding: "14px", borderRadius: 14,
            border: "1.5px solid rgba(255,255,255,0.08)",
            background: "rgba(255,255,255,0.04)", color: "#718096",
            fontSize: 14, fontWeight: 600, cursor: "pointer", letterSpacing: "0.05em",
            transition: "all 0.2s ease", textTransform: "uppercase",
          }}
          onMouseEnter={e => { e.target.style.background = "rgba(245,101,101,0.1)"; e.target.style.color = "#fc8181"; e.target.style.borderColor = "rgba(245,101,101,0.3)"; }}
          onMouseLeave={e => { e.target.style.background = "rgba(255,255,255,0.04)"; e.target.style.color = "#718096"; e.target.style.borderColor = "rgba(255,255,255,0.08)"; }}
        >
          ↺ Reset
        </button>
      </div>
    </div>
  );
}

function ResultRow({ label, value }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.03)", borderRadius: 12, padding: "14px 16px",
      border: "1px solid rgba(255,255,255,0.05)",
    }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: "#718096", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>
        {label}
      </div>
      <div className="result-num" style={{ fontSize: 20, fontWeight: 500, color: "#e2e8f0", fontFamily: "'DM Mono', monospace" }}>
        {value}
      </div>
    </div>
  );
}
