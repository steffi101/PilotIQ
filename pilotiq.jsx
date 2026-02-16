import { useState, useEffect, useRef } from "react";

const COLORS = {
  bg: "#0a0b0f",
  surface: "#12141c",
  surfaceHover: "#1a1d2a",
  card: "#161822",
  border: "#1e2133",
  borderAccent: "#2a2d42",
  text: "#e8e9f0",
  textMuted: "#8789a3",
  textDim: "#555770",
  accent: "#00e5a0",
  accentDim: "#00e5a022",
  warning: "#ffb347",
  warningDim: "#ffb34722",
  danger: "#ff5e7d",
  dangerDim: "#ff5e7d22",
  info: "#47b3ff",
  infoDim: "#47b3ff22",
  purple: "#a78bfa",
  purpleDim: "#a78bfa22",
};

const pilots = [
  {
    id: 1, company: "Meridian Health Systems", industry: "Healthcare", deal: "$2.4M ARR",
    stage: "Week 6 of 8", health: 87, risk: "low", champion: "VP of Clinical Ops",
    kpis: [
      { name: "Diagnosis Accuracy", baseline: "71%", current: "89%", target: "85%", status: "exceeded" },
      { name: "Avg Processing Time", baseline: "34 min", current: "12 min", target: "15 min", status: "exceeded" },
      { name: "Staff Adoption", baseline: "0%", current: "64%", target: "70%", status: "at_risk" },
    ],
    signals: [
      { type: "positive", text: "CFO joined last review call — buying signal", time: "2 days ago" },
      { type: "positive", text: "Requested security questionnaire — procurement engaged", time: "4 days ago" },
      { type: "warning", text: "Champion PTO next week — maintain momentum with backup", time: "1 day ago" },
    ],
    nextAction: "Schedule CFO 1:1 to present ROI model before champion PTO",
    conversionProb: 82,
    daysToDecision: 14,
  },
  {
    id: 2, company: "Atlas Financial Group", industry: "Financial Services", deal: "$4.1M ARR",
    stage: "Week 3 of 12", health: 54, risk: "high", champion: "Head of Risk Analytics",
    kpis: [
      { name: "False Positive Rate", baseline: "23%", current: "19%", target: "10%", status: "behind" },
      { name: "Alert Triage Speed", baseline: "45 min", current: "28 min", target: "15 min", status: "behind" },
      { name: "Analyst Satisfaction", baseline: "3.2/5", current: "3.8/5", target: "4.5/5", status: "on_track" },
    ],
    signals: [
      { type: "danger", text: "CISO raised data residency concerns — blocker risk", time: "1 day ago" },
      { type: "warning", text: "No exec sponsor identified above champion", time: "5 days ago" },
      { type: "positive", text: "Analysts requesting expanded feature access", time: "3 days ago" },
    ],
    nextAction: "Prepare data residency compliance brief for CISO meeting",
    conversionProb: 38,
    daysToDecision: 63,
  },
  {
    id: 3, company: "Velocity Logistics", industry: "Supply Chain", deal: "$1.8M ARR",
    stage: "Week 10 of 10", health: 93, risk: "low", champion: "COO",
    kpis: [
      { name: "Route Optimization", baseline: "12% waste", current: "4% waste", target: "6% waste", status: "exceeded" },
      { name: "Delivery On-Time %", baseline: "84%", current: "96%", target: "93%", status: "exceeded" },
      { name: "Fuel Cost Reduction", baseline: "$0", current: "$420K/yr", target: "$300K/yr", status: "exceeded" },
    ],
    signals: [
      { type: "positive", text: "Legal sent MSA redlines — contract negotiation active", time: "1 day ago" },
      { type: "positive", text: "COO mentioned in board meeting per LinkedIn", time: "3 days ago" },
      { type: "positive", text: "Asked about multi-region expansion pricing", time: "2 days ago" },
    ],
    nextAction: "Send expansion pricing proposal — strike while iron is hot",
    conversionProb: 94,
    daysToDecision: 5,
  },
  {
    id: 4, company: "NovaChem Industries", industry: "Manufacturing", deal: "$3.2M ARR",
    stage: "Week 5 of 8", health: 41, risk: "critical", champion: "Director of QA",
    kpis: [
      { name: "Defect Detection Rate", baseline: "82%", current: "78%", target: "95%", status: "behind" },
      { name: "Inspection Throughput", baseline: "200/hr", current: "185/hr", target: "350/hr", status: "behind" },
      { name: "Integration Uptime", baseline: "N/A", current: "87%", target: "99.5%", status: "behind" },
    ],
    signals: [
      { type: "danger", text: "Production line integration causing downtime — escalation risk", time: "6 hours ago" },
      { type: "danger", text: "Champion went silent after last status call", time: "3 days ago" },
      { type: "warning", text: "Competing vendor demo scheduled for next week", time: "2 days ago" },
    ],
    nextAction: "Emergency: Deploy solutions engineer on-site within 48 hours",
    conversionProb: 19,
    daysToDecision: 21,
  },
];

const portfolioMetrics = {
  totalPilots: 12,
  activePipeline: "$28.6M",
  avgConversion: "34%",
  industryAvg: "5%",
  atRisk: 4,
  closingThisMonth: 2,
  avgTimeToDecision: "32 days",
  revenueAtRisk: "$8.9M",
};

// ── Utility Components ──

function AnimatedNumber({ value, suffix = "", duration = 1500 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = parseInt(value);
    if (isNaN(end)) { setDisplay(value); return; }
    const step = Math.max(1, Math.floor(end / (duration / 16)));
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setDisplay(end); clearInterval(timer); }
      else setDisplay(start);
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <span>{display}{suffix}</span>;
}

function HealthBar({ value, size = "md" }) {
  const color = value >= 75 ? COLORS.accent : value >= 50 ? COLORS.warning : COLORS.danger;
  const h = size === "sm" ? "4px" : "6px";
  return (
    <div style={{ width: "100%", height: h, background: COLORS.border, borderRadius: 99 }}>
      <div style={{
        width: `${value}%`, height: "100%", borderRadius: 99,
        background: `linear-gradient(90deg, ${color}88, ${color})`,
        transition: "width 1.2s cubic-bezier(.22,1,.36,1)",
      }} />
    </div>
  );
}

function Badge({ type, children }) {
  const styles = {
    exceeded: { bg: COLORS.accentDim, color: COLORS.accent, border: `1px solid ${COLORS.accent}33` },
    on_track: { bg: COLORS.infoDim, color: COLORS.info, border: `1px solid ${COLORS.info}33` },
    at_risk: { bg: COLORS.warningDim, color: COLORS.warning, border: `1px solid ${COLORS.warning}33` },
    behind: { bg: COLORS.dangerDim, color: COLORS.danger, border: `1px solid ${COLORS.danger}33` },
    low: { bg: COLORS.accentDim, color: COLORS.accent, border: `1px solid ${COLORS.accent}33` },
    high: { bg: COLORS.warningDim, color: COLORS.warning, border: `1px solid ${COLORS.warning}33` },
    critical: { bg: COLORS.dangerDim, color: COLORS.danger, border: `1px solid ${COLORS.danger}33` },
    positive: { bg: COLORS.accentDim, color: COLORS.accent, border: `1px solid ${COLORS.accent}33` },
    warning: { bg: COLORS.warningDim, color: COLORS.warning, border: `1px solid ${COLORS.warning}33` },
    danger: { bg: COLORS.dangerDim, color: COLORS.danger, border: `1px solid ${COLORS.danger}33` },
  };
  const s = styles[type] || styles.on_track;
  return (
    <span style={{
      display: "inline-block", padding: "2px 10px", borderRadius: 99,
      fontSize: 11, fontWeight: 600, letterSpacing: "0.5px", textTransform: "uppercase",
      background: s.bg, color: s.color, border: s.border,
    }}>{children}</span>
  );
}

function SignalDot({ type }) {
  const color = type === "positive" ? COLORS.accent : type === "warning" ? COLORS.warning : COLORS.danger;
  return (
    <span style={{
      display: "inline-block", width: 8, height: 8, borderRadius: "50%",
      background: color, boxShadow: `0 0 8px ${color}66`, flexShrink: 0,
    }} />
  );
}

// ── Main App ──

export default function PilotIQ() {
  const [selectedPilot, setSelectedPilot] = useState(null);
  const [view, setView] = useState("dashboard"); // dashboard | detail
  const [animReady, setAnimReady] = useState(false);

  useEffect(() => { setTimeout(() => setAnimReady(true), 100); }, []);

  const openPilot = (pilot) => { setSelectedPilot(pilot); setView("detail"); };
  const goBack = () => { setView("dashboard"); setSelectedPilot(null); };

  return (
    <div style={{
      minHeight: "100vh", background: COLORS.bg, color: COLORS.text,
      fontFamily: "'DM Sans', 'Satoshi', system-ui, sans-serif",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />

      {/* ── Header ── */}
      <header style={{
        padding: "20px 32px", borderBottom: `1px solid ${COLORS.border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: `linear-gradient(180deg, ${COLORS.surface} 0%, ${COLORS.bg} 100%)`,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.info})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "'Space Mono', monospace", fontWeight: 700, fontSize: 14, color: COLORS.bg,
          }}>PQ</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.3px" }}>PilotIQ</div>
            <div style={{ fontSize: 11, color: COLORS.textMuted, letterSpacing: "0.5px", textTransform: "uppercase" }}>
              Pilot-to-Production Intelligence
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {view === "detail" && (
            <button onClick={goBack} style={{
              background: COLORS.surface, border: `1px solid ${COLORS.border}`,
              color: COLORS.text, padding: "8px 16px", borderRadius: 8, cursor: "pointer",
              fontSize: 13, fontWeight: 500,
            }}>← Back to Dashboard</button>
          )}
          <div style={{
            padding: "6px 14px", borderRadius: 99, background: COLORS.accentDim,
            border: `1px solid ${COLORS.accent}33`, fontSize: 12, color: COLORS.accent, fontWeight: 600,
          }}>Live</div>
        </div>
      </header>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 24px 60px" }}>
        {view === "dashboard" ? (
          <DashboardView animReady={animReady} onOpenPilot={openPilot} />
        ) : (
          <PilotDetailView pilot={selectedPilot} />
        )}
      </div>
    </div>
  );
}

// ── Dashboard View ──

function DashboardView({ animReady, onOpenPilot }) {
  return (
    <div style={{
      opacity: animReady ? 1 : 0, transform: animReady ? "translateY(0)" : "translateY(12px)",
      transition: "all 0.6s cubic-bezier(.22,1,.36,1)",
    }}>
      {/* Problem Statement Banner */}
      <div style={{
        background: `linear-gradient(135deg, ${COLORS.surface} 0%, #1a1225 100%)`,
        border: `1px solid ${COLORS.borderAccent}`,
        borderRadius: 16, padding: "28px 32px", marginBottom: 28,
        position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: -40, right: -40, width: 200, height: 200,
          background: `radial-gradient(circle, ${COLORS.accent}08, transparent 70%)`,
          borderRadius: "50%",
        }} />
        <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: COLORS.accent, fontWeight: 600, marginBottom: 8 }}>
          The Problem
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.5px", lineHeight: 1.3, marginBottom: 10, maxWidth: 700 }}>
          95% of enterprise AI pilots never convert to production contracts.
        </div>
        <div style={{ fontSize: 14, color: COLORS.textMuted, lineHeight: 1.6, maxWidth: 680 }}>
          AI companies lose $billions in pipeline every year to "pilot purgatory" — deals that show promise but stall due to 
          misaligned KPIs, missing executive sponsors, untracked buying signals, and zero systematic conversion playbooks. 
          PilotIQ transforms pilot management from guesswork into a data-driven conversion engine.
        </div>
      </div>

      {/* Portfolio Metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Active Pipeline", value: portfolioMetrics.activePipeline, sub: `${portfolioMetrics.totalPilots} pilots`, color: COLORS.text },
          { label: "Conversion Rate", value: "34%", sub: "vs. 5% industry avg", color: COLORS.accent },
          { label: "Revenue at Risk", value: portfolioMetrics.revenueAtRisk, sub: `${portfolioMetrics.atRisk} pilots flagged`, color: COLORS.danger },
          { label: "Closing This Month", value: "2", sub: "$4.2M potential", color: COLORS.info },
        ].map((m, i) => (
          <div key={i} style={{
            background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14,
            padding: "22px 24px",
          }}>
            <div style={{ fontSize: 11, color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: "1px", marginBottom: 10 }}>
              {m.label}
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: m.color, letterSpacing: "-1px", fontFamily: "'Space Mono', monospace" }}>
              {m.value}
            </div>
            <div style={{ fontSize: 12, color: COLORS.textDim, marginTop: 4 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Conversion Funnel */}
      <div style={{
        background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14,
        padding: "24px 28px", marginBottom: 28,
      }}>
        <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: COLORS.textMuted, fontWeight: 600, marginBottom: 20 }}>
          Pilot Conversion Funnel — Last 12 Months
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
          {[
            { label: "Pilots Started", count: 47, pct: "100%", w: "100%" },
            { label: "KPIs Met", count: 28, pct: "60%", w: "60%" },
            { label: "Exec Sponsor", count: 18, pct: "38%", w: "38%" },
            { label: "Procurement", count: 12, pct: "26%", w: "26%" },
            { label: "Converted", count: 8, pct: "17%", w: "17%" },
          ].map((stage, i) => (
            <div key={i} style={{ flex: 1, textAlign: "center" }}>
              <div style={{
                height: 40, background: `linear-gradient(90deg, ${COLORS.accent}${Math.round(15 + i * 10).toString(16)}, ${COLORS.info}${Math.round(15 + i * 10).toString(16)})`,
                borderRadius: i === 0 ? "8px 0 0 8px" : i === 4 ? "0 8px 8px 0" : 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                borderRight: i < 4 ? `1px solid ${COLORS.bg}` : "none",
                position: "relative",
              }}>
                <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 16, fontWeight: 700 }}>{stage.count}</span>
              </div>
              <div style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 8 }}>{stage.label}</div>
              <div style={{ fontSize: 10, color: COLORS.textDim }}>{stage.pct}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 16, padding: "12px 16px", background: COLORS.accentDim, borderRadius: 8, border: `1px solid ${COLORS.accent}22` }}>
          <span style={{ fontSize: 12, color: COLORS.accent, fontWeight: 600 }}>PilotIQ Impact: </span>
          <span style={{ fontSize: 12, color: COLORS.textMuted }}>
            Teams using PilotIQ convert at 34% vs. 5% industry average — a 6.8x improvement driven by signal-based intervention timing and automated stakeholder engagement tracking.
          </span>
        </div>
      </div>

      {/* Active Pilots Table */}
      <div style={{
        background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14,
        overflow: "hidden",
      }}>
        <div style={{ padding: "20px 28px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: COLORS.textMuted, fontWeight: 600 }}>
            Active Pilots — Prioritized by Risk
          </div>
          <div style={{ fontSize: 11, color: COLORS.textDim }}>Click a pilot to see full intelligence</div>
        </div>

        {[...pilots].sort((a, b) => a.health - b.health).map((pilot, i) => (
          <div key={pilot.id} onClick={() => onOpenPilot(pilot)} style={{
            padding: "20px 28px", borderBottom: `1px solid ${COLORS.border}`,
            display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1.2fr 0.8fr", alignItems: "center", gap: 16,
            cursor: "pointer", transition: "background 0.2s",
            background: i % 2 === 0 ? "transparent" : `${COLORS.surface}44`,
          }}
          onMouseEnter={e => e.currentTarget.style.background = COLORS.surfaceHover}
          onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? "transparent" : `${COLORS.surface}44`}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 3 }}>{pilot.company}</div>
              <div style={{ fontSize: 12, color: COLORS.textMuted }}>{pilot.industry} · {pilot.deal}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 6 }}>{pilot.stage}</div>
              <HealthBar value={pilot.health} size="sm" />
            </div>
            <div style={{ textAlign: "center" }}>
              <Badge type={pilot.risk}>{pilot.risk} risk</Badge>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{
                fontFamily: "'Space Mono', monospace", fontSize: 20, fontWeight: 700,
                color: pilot.conversionProb >= 70 ? COLORS.accent : pilot.conversionProb >= 40 ? COLORS.warning : COLORS.danger,
              }}>{pilot.conversionProb}%</div>
              <div style={{ fontSize: 10, color: COLORS.textDim }}>conversion prob</div>
            </div>
            <div style={{ fontSize: 12, color: COLORS.textMuted, lineHeight: 1.4 }}>
              {pilot.signals[0]?.text?.slice(0, 50)}...
            </div>
            <div style={{ textAlign: "right", fontSize: 12, color: COLORS.textDim }}>
              {pilot.daysToDecision}d to decision
            </div>
          </div>
        ))}
      </div>

      {/* AI Recommendations */}
      <div style={{
        marginTop: 28, background: `linear-gradient(135deg, #0d1520 0%, ${COLORS.card} 100%)`,
        border: `1px solid ${COLORS.info}22`, borderRadius: 14, padding: "24px 28px",
      }}>
        <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: COLORS.info, fontWeight: 600, marginBottom: 16 }}>
          ⚡ AI-Prioritized Actions — This Week
        </div>
        {[
          { urgency: "critical", action: "Deploy solutions engineer to NovaChem within 48hrs", impact: "Save $3.2M deal — integration failures causing churn signals", pilot: "NovaChem Industries" },
          { urgency: "high", action: "Schedule CFO 1:1 at Meridian before champion PTO", impact: "82% conversion probability — closing window in 14 days", pilot: "Meridian Health" },
          { urgency: "high", action: "Prepare data residency compliance brief for Atlas CISO", impact: "Remove blocker on $4.1M deal — CISO meeting Thursday", pilot: "Atlas Financial" },
          { urgency: "medium", action: "Send expansion pricing to Velocity COO", impact: "94% conversion — COO actively championing to board", pilot: "Velocity Logistics" },
        ].map((item, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "flex-start", gap: 14, padding: "14px 0",
            borderBottom: i < 3 ? `1px solid ${COLORS.border}` : "none",
          }}>
            <Badge type={item.urgency === "critical" ? "behind" : item.urgency === "high" ? "at_risk" : "on_track"}>
              {item.urgency}
            </Badge>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 3 }}>{item.action}</div>
              <div style={{ fontSize: 12, color: COLORS.textMuted }}>{item.impact}</div>
            </div>
            <div style={{ fontSize: 11, color: COLORS.textDim, whiteSpace: "nowrap" }}>{item.pilot}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Pilot Detail View ──

function PilotDetailView({ pilot }) {
  if (!pilot) return null;

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>

      {/* Header */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "flex-start",
        marginBottom: 28, paddingBottom: 24, borderBottom: `1px solid ${COLORS.border}`,
      }}>
        <div>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: COLORS.textMuted, fontWeight: 600, marginBottom: 6 }}>
            Pilot Intelligence Report
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.5px", marginBottom: 6 }}>{pilot.company}</div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span style={{ fontSize: 14, color: COLORS.textMuted }}>{pilot.industry}</span>
            <span style={{ color: COLORS.textDim }}>·</span>
            <span style={{ fontSize: 14, color: COLORS.text, fontWeight: 600 }}>{pilot.deal}</span>
            <span style={{ color: COLORS.textDim }}>·</span>
            <span style={{ fontSize: 14, color: COLORS.textMuted }}>{pilot.stage}</span>
            <Badge type={pilot.risk}>{pilot.risk} risk</Badge>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{
            fontFamily: "'Space Mono', monospace", fontSize: 48, fontWeight: 700, lineHeight: 1,
            color: pilot.conversionProb >= 70 ? COLORS.accent : pilot.conversionProb >= 40 ? COLORS.warning : COLORS.danger,
          }}>{pilot.conversionProb}%</div>
          <div style={{ fontSize: 11, color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: "1px" }}>
            Conversion Probability
          </div>
          <div style={{ fontSize: 12, color: COLORS.textDim, marginTop: 4 }}>{pilot.daysToDecision} days to decision</div>
        </div>
      </div>

      {/* Two column grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 24 }}>

        {/* Left: KPIs */}
        <div style={{
          background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14,
          padding: "24px 28px",
        }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: COLORS.textMuted, fontWeight: 600, marginBottom: 20 }}>
            Pilot KPIs — Success Criteria Tracking
          </div>
          {pilot.kpis.map((kpi, i) => (
            <div key={i} style={{
              padding: "16px 0", borderBottom: i < pilot.kpis.length - 1 ? `1px solid ${COLORS.border}` : "none",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{kpi.name}</div>
                <Badge type={kpi.status}>{kpi.status.replace("_", " ")}</Badge>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 10, color: COLORS.textDim, textTransform: "uppercase", letterSpacing: "0.5px" }}>Baseline</div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 15, color: COLORS.textMuted }}>{kpi.baseline}</div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: COLORS.textDim, textTransform: "uppercase", letterSpacing: "0.5px" }}>Current</div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 15, fontWeight: 700 }}>{kpi.current}</div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: COLORS.textDim, textTransform: "uppercase", letterSpacing: "0.5px" }}>Target</div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 15, color: COLORS.accent }}>{kpi.target}</div>
                </div>
              </div>
              <HealthBar value={kpi.status === "exceeded" ? 100 : kpi.status === "on_track" ? 70 : kpi.status === "at_risk" ? 50 : 25} />
            </div>
          ))}
        </div>

        {/* Right: Signals + Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

          {/* Buying Signals */}
          <div style={{
            background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14,
            padding: "24px 28px",
          }}>
            <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: COLORS.textMuted, fontWeight: 600, marginBottom: 16 }}>
              Live Buying Signals
            </div>
            {pilot.signals.map((sig, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 0",
                borderBottom: i < pilot.signals.length - 1 ? `1px solid ${COLORS.border}` : "none",
              }}>
                <div style={{ marginTop: 4 }}><SignalDot type={sig.type} /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, lineHeight: 1.5 }}>{sig.text}</div>
                  <div style={{ fontSize: 11, color: COLORS.textDim, marginTop: 3 }}>{sig.time}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Stakeholder Map */}
          <div style={{
            background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14,
            padding: "24px 28px",
          }}>
            <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: COLORS.textMuted, fontWeight: 600, marginBottom: 16 }}>
              Stakeholder Engagement
            </div>
            {[
              { role: pilot.champion, type: "Champion", engagement: "High", color: COLORS.accent },
              { role: "CFO / Budget Owner", type: "Economic Buyer", engagement: pilot.conversionProb > 70 ? "Active" : "Unknown", color: pilot.conversionProb > 70 ? COLORS.info : COLORS.textDim },
              { role: "IT / Security", type: "Technical Gatekeeper", engagement: pilot.risk === "critical" ? "Blocker" : "Neutral", color: pilot.risk === "critical" ? COLORS.danger : COLORS.warning },
              { role: "End Users", type: "Day-to-Day", engagement: pilot.health > 70 ? "Advocates" : "Mixed", color: pilot.health > 70 ? COLORS.accent : COLORS.warning },
            ].map((s, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "10px 0", borderBottom: i < 3 ? `1px solid ${COLORS.border}` : "none",
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{s.role}</div>
                  <div style={{ fontSize: 11, color: COLORS.textDim }}>{s.type}</div>
                </div>
                <div style={{
                  fontSize: 12, fontWeight: 600, color: s.color,
                  padding: "2px 10px", borderRadius: 99, background: `${s.color}15`,
                }}>{s.engagement}</div>
              </div>
            ))}
          </div>

          {/* Next Best Action */}
          <div style={{
            background: `linear-gradient(135deg, #0d2018 0%, ${COLORS.card} 100%)`,
            border: `1px solid ${COLORS.accent}22`, borderRadius: 14, padding: "24px 28px",
          }}>
            <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: COLORS.accent, fontWeight: 600, marginBottom: 10 }}>
              ⚡ AI-Recommended Next Action
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.4 }}>
              {pilot.nextAction}
            </div>
          </div>
        </div>
      </div>

      {/* Conversion Timeline */}
      <div style={{
        marginTop: 24, background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14,
        padding: "24px 28px",
      }}>
        <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: COLORS.textMuted, fontWeight: 600, marginBottom: 20 }}>
          Conversion Readiness Checklist
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16 }}>
          {[
            { step: "KPIs Defined", done: true },
            { step: "Baseline Set", done: true },
            { step: "Results Proven", done: pilot.health > 70 },
            { step: "Exec Sponsor", done: pilot.conversionProb > 60 },
            { step: "Procurement", done: pilot.conversionProb > 80 },
          ].map((item, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{
                width: 44, height: 44, borderRadius: "50%", margin: "0 auto 10px",
                background: item.done ? COLORS.accentDim : COLORS.surface,
                border: `2px solid ${item.done ? COLORS.accent : COLORS.borderAccent}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, color: item.done ? COLORS.accent : COLORS.textDim,
                transition: "all 0.3s",
              }}>
                {item.done ? "✓" : (i + 1)}
              </div>
              <div style={{ fontSize: 12, color: item.done ? COLORS.text : COLORS.textDim, fontWeight: item.done ? 600 : 400 }}>
                {item.step}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
