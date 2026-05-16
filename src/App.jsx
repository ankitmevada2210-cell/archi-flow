import { useState, useEffect, useRef } from "react";

// ─── Utility ────────────────────────────────────────────────────────────────
const useLocalStorage = (key, init) => {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? init; }
    catch { return init; }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(val)), [key, val]);
  return [val, setVal];
};

const uid = () => Math.random().toString(36).slice(2, 9);
const today = () => new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

// ─── Icons (inline SVG) ──────────────────────────────────────────────────────
const Icon = ({ name, size = 16, cls = "" }) => {
  const paths = {
    check:     "M20 6L9 17l-5-5",
    plus:      "M12 5v14M5 12h14",
    trash:     "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
    grid:      "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    list:      "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
    clock:     "M12 2a10 10 0 100 20A10 10 0 0012 2zM12 6v6l4 2",
    note:      "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8",
    folder:    "M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z",
    star:      "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
    edit:      "M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z",
    home:      "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2zM9 22V12h6v10",
    archive:   "M21 8v13H3V8M1 3h22v5H1zM10 12h4",
    sun:       "M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 6a6 6 0 100 12A6 6 0 0012 6z",
    x:         "M18 6L6 18M6 6l12 12",
    chevron:   "M9 18l6-6-6-6",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={cls}>
      <path d={paths[name]} />
    </svg>
  );
};

// ─── Styles (injected) ───────────────────────────────────────────────────────
const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --cream:   #F7F4EF;
    --parchment: #EDE8DF;
    --stone:   #C9BFB0;
    --charcoal: #2C2825;
    --ink:     #4A4540;
    --muted:   #8C857D;
    --accent:  #8B6F47;
    --accent2: #C4956A;
    --success: #6A8B6A;
    --danger:  #B56A5A;
    --white:   #FEFEFE;
    --shadow:  0 2px 12px rgba(44,40,37,0.08);
    --shadow-lg: 0 8px 32px rgba(44,40,37,0.12);
    --radius:  14px;
    --radius-sm: 8px;
  }

  body {
    font-family: 'DM Sans', sans-serif;
    background: var(--cream);
    color: var(--charcoal);
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
  }

  #root { display: flex; flex-direction: column; min-height: 100vh; }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--stone); border-radius: 99px; }

  /* Animations */
  @keyframes fadeSlideIn {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes scaleIn {
    from { opacity: 0; transform: scale(0.96); }
    to   { opacity: 1; transform: scale(1); }
  }
  @keyframes slideRight {
    from { transform: translateX(-8px); opacity: 0; }
    to   { transform: translateX(0); opacity: 1; }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.6; }
  }
  @keyframes checkmark {
    from { stroke-dashoffset: 30; }
    to   { stroke-dashoffset: 0; }
  }

  .fade-in    { animation: fadeSlideIn 0.35s ease both; }
  .scale-in   { animation: scaleIn 0.25s ease both; }
  .slide-in   { animation: slideRight 0.3s ease both; }

  /* Navbar */
  .navbar {
    position: sticky; top: 0; z-index: 100;
    background: rgba(247,244,239,0.88);
    backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--parchment);
    padding: 0 28px;
    height: 60px;
    display: flex; align-items: center; justify-content: space-between;
  }
  .navbar-logo {
    font-family: 'DM Serif Display', serif;
    font-size: 22px; letter-spacing: -0.5px;
    color: var(--charcoal);
    display: flex; align-items: center; gap: 8px;
  }
  .navbar-logo span { color: var(--accent); }
  .logo-dot {
    width: 8px; height: 8px; border-radius: 50%;
    background: var(--accent2);
    display: inline-block;
    animation: pulse 2.4s ease infinite;
  }
  .nav-tabs { display: flex; gap: 4px; }
  .nav-tab {
    display: flex; align-items: center; gap: 6px;
    padding: 7px 14px; border-radius: var(--radius-sm);
    font-size: 13.5px; font-weight: 500;
    color: var(--muted); cursor: pointer;
    border: none; background: none;
    transition: all 0.2s ease;
    white-space: nowrap;
  }
  .nav-tab:hover { color: var(--charcoal); background: var(--parchment); }
  .nav-tab.active { color: var(--accent); background: rgba(139,111,71,0.1); }
  .nav-date {
    font-size: 12.5px; color: var(--muted); font-weight: 400;
    display: flex; align-items: center; gap: 6px;
  }

  /* Layout */
  .main { flex: 1; padding: 28px; max-width: 1280px; margin: 0 auto; width: 100%; }

  /* Dashboard hero */
  .hero {
    background: var(--charcoal);
    border-radius: 20px;
    padding: 36px 40px;
    margin-bottom: 28px;
    display: flex; align-items: center; justify-content: space-between;
    overflow: hidden; position: relative;
    animation: scaleIn 0.4s ease both;
  }
  .hero::before {
    content: '';
    position: absolute; right: -40px; top: -60px;
    width: 300px; height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(196,149,106,0.2) 0%, transparent 70%);
  }
  .hero::after {
    content: '';
    position: absolute; right: 120px; bottom: -80px;
    width: 200px; height: 200px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(139,111,71,0.15) 0%, transparent 70%);
  }
  .hero-text h1 {
    font-family: 'DM Serif Display', serif;
    font-size: 32px; color: var(--white);
    line-height: 1.15; letter-spacing: -0.5px;
    margin-bottom: 8px;
  }
  .hero-text h1 em { color: var(--accent2); font-style: italic; }
  .hero-text p { font-size: 14px; color: var(--stone); font-weight: 300; }
  .hero-stats { display: flex; gap: 24px; z-index: 1; }
  .stat-pill {
    text-align: center;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 12px; padding: 14px 22px;
  }
  .stat-num {
    font-family: 'DM Serif Display', serif;
    font-size: 28px; color: var(--white); line-height: 1;
  }
  .stat-label { font-size: 11px; color: var(--stone); margin-top: 4px; text-transform: uppercase; letter-spacing: 0.8px; }

  /* Cards */
  .card {
    background: var(--white);
    border-radius: var(--radius);
    box-shadow: var(--shadow);
    border: 1px solid rgba(201,191,176,0.35);
    overflow: hidden;
    animation: fadeSlideIn 0.4s ease both;
  }
  .card-header {
    padding: 20px 24px 16px;
    border-bottom: 1px solid var(--parchment);
    display: flex; align-items: center; justify-content: space-between;
  }
  .card-title {
    font-family: 'DM Serif Display', serif;
    font-size: 17px; color: var(--charcoal);
    display: flex; align-items: center; gap: 8px;
  }
  .card-title .icon-wrap {
    width: 30px; height: 30px; border-radius: 8px;
    background: rgba(139,111,71,0.1);
    display: flex; align-items: center; justify-content: center;
    color: var(--accent);
  }
  .card-body { padding: 16px 24px 20px; }

  /* Grid */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; }
  .col-span-2 { grid-column: span 2; }

  /* Inputs */
  .input-row {
    display: flex; gap: 8px; margin-bottom: 16px;
  }
  .input {
    flex: 1; padding: 10px 14px;
    border: 1.5px solid var(--parchment);
    border-radius: var(--radius-sm);
    font-family: 'DM Sans', sans-serif;
    font-size: 13.5px; color: var(--charcoal);
    background: var(--cream);
    outline: none; transition: border 0.2s;
  }
  .input:focus { border-color: var(--accent); background: var(--white); }
  .input::placeholder { color: var(--stone); }
  .input-sm { padding: 7px 12px; font-size: 13px; }
  select.input { cursor: pointer; }

  /* Buttons */
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    padding: 9px 18px; border-radius: var(--radius-sm);
    font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 500;
    cursor: pointer; border: none; transition: all 0.2s;
    white-space: nowrap;
  }
  .btn-primary {
    background: var(--charcoal); color: var(--white);
  }
  .btn-primary:hover { background: var(--accent); transform: translateY(-1px); box-shadow: 0 4px 14px rgba(139,111,71,0.3); }
  .btn-ghost {
    background: transparent; color: var(--muted); border: 1.5px solid var(--parchment);
  }
  .btn-ghost:hover { border-color: var(--stone); color: var(--charcoal); background: var(--parchment); }
  .btn-icon {
    padding: 7px; border-radius: 8px; background: transparent; color: var(--muted);
    border: none; cursor: pointer; display: flex; align-items: center; justify-content: center;
    transition: all 0.15s;
  }
  .btn-icon:hover { background: var(--parchment); color: var(--charcoal); }
  .btn-icon.danger:hover { background: rgba(181,106,90,0.12); color: var(--danger); }
  .btn-icon.success:hover { background: rgba(106,139,106,0.12); color: var(--success); }
  .btn-sm { padding: 6px 14px; font-size: 12.5px; }

  /* Task items */
  .task-item {
    display: flex; align-items: center; gap: 12px;
    padding: 11px 0;
    border-bottom: 1px solid var(--parchment);
    animation: slideRight 0.25s ease both;
    transition: opacity 0.2s;
  }
  .task-item:last-child { border-bottom: none; }
  .task-item.done { opacity: 0.5; }
  .task-check {
    width: 20px; height: 20px; border-radius: 6px;
    border: 1.5px solid var(--stone);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; flex-shrink: 0;
    transition: all 0.2s; background: transparent;
  }
  .task-check:hover { border-color: var(--accent); }
  .task-check.checked { background: var(--success); border-color: var(--success); }
  .task-text {
    flex: 1; font-size: 13.5px; color: var(--ink);
    line-height: 1.4;
  }
  .task-item.done .task-text { text-decoration: line-through; color: var(--muted); }
  .task-badge {
    font-size: 11px; font-weight: 500; padding: 3px 9px; border-radius: 99px;
    text-transform: capitalize;
  }
  .badge-high   { background: rgba(181,106,90,0.12); color: var(--danger); }
  .badge-medium { background: rgba(196,149,106,0.15); color: var(--accent2); }
  .badge-low    { background: rgba(106,139,106,0.12); color: var(--success); }

  /* Project cards */
  .project-card {
    border-radius: 12px;
    border: 1.5px solid var(--parchment);
    padding: 18px 20px;
    cursor: pointer;
    transition: all 0.2s;
    animation: scaleIn 0.3s ease both;
    position: relative; overflow: hidden;
  }
  .project-card::before {
    content: '';
    position: absolute; top: 0; left: 0;
    width: 4px; height: 100%;
    background: var(--accent2);
    border-radius: 2px 0 0 2px;
  }
  .project-card.freelance::before { background: #7BA5B5; }
  .project-card.research::before { background: #9B8BB5; }
  .project-card:hover { border-color: var(--stone); transform: translateY(-2px); box-shadow: var(--shadow); }
  .project-name { font-weight: 600; font-size: 14px; color: var(--charcoal); margin-bottom: 4px; }
  .project-meta { font-size: 12px; color: var(--muted); margin-bottom: 12px; }
  .progress-bar {
    height: 5px; background: var(--parchment); border-radius: 99px;
    overflow: hidden; margin-bottom: 6px;
  }
  .progress-fill {
    height: 100%; border-radius: 99px;
    background: linear-gradient(90deg, var(--accent) 0%, var(--accent2) 100%);
    transition: width 0.5s ease;
  }
  .progress-label { font-size: 11px; color: var(--muted); display: flex; justify-content: space-between; }
  .project-type-badge {
    display: inline-block; font-size: 11px; font-weight: 500;
    padding: 3px 9px; border-radius: 99px; margin-bottom: 8px;
    text-transform: capitalize;
  }
  .badge-studio    { background: rgba(139,111,71,0.12); color: var(--accent); }
  .badge-freelance { background: rgba(123,165,181,0.12); color: #5A8EA0; }
  .badge-research  { background: rgba(155,139,181,0.12); color: #7A6BA0; }

  /* Schedule */
  .schedule-row {
    display: flex; align-items: center; gap: 14px;
    padding: 10px 0;
    border-bottom: 1px solid var(--parchment);
    animation: slideRight 0.25s ease both;
    cursor: pointer; transition: opacity 0.15s;
  }
  .schedule-row:last-child { border-bottom: none; }
  .schedule-row:hover { opacity: 0.8; }
  .schedule-time {
    font-size: 12px; color: var(--muted); font-weight: 500;
    width: 70px; flex-shrink: 0; letter-spacing: 0.3px;
  }
  .schedule-bar {
    width: 4px; height: 38px; border-radius: 99px; flex-shrink: 0;
  }
  .schedule-content .title { font-size: 13.5px; font-weight: 500; color: var(--charcoal); }
  .schedule-content .sub   { font-size: 12px; color: var(--muted); margin-top: 2px; }
  .schedule-dot {
    width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0;
  }

  /* Notes */
  .note-card {
    border-radius: 12px;
    background: var(--cream);
    border: 1.5px solid var(--parchment);
    padding: 16px 18px;
    cursor: pointer;
    transition: all 0.2s;
    animation: scaleIn 0.3s ease both;
    position: relative;
  }
  .note-card:hover { border-color: var(--stone); box-shadow: var(--shadow); }
  .note-card.selected { border-color: var(--accent); background: rgba(139,111,71,0.04); }
  .note-title { font-weight: 600; font-size: 13.5px; color: var(--charcoal); margin-bottom: 6px; }
  .note-preview { font-size: 12.5px; color: var(--muted); line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .note-date { font-size: 11px; color: var(--stone); margin-top: 8px; }
  .note-editor {
    border: none; resize: none; outline: none;
    width: 100%; font-family: 'DM Sans', sans-serif;
    font-size: 14px; color: var(--ink); line-height: 1.7;
    background: transparent; min-height: 200px;
  }
  .note-editor-title {
    border: none; outline: none; width: 100%;
    font-family: 'DM Serif Display', serif;
    font-size: 22px; color: var(--charcoal);
    background: transparent; margin-bottom: 12px;
  }
  .notes-layout { display: flex; gap: 20px; }
  .notes-list { width: 240px; flex-shrink: 0; display: flex; flex-direction: column; gap: 8px; }
  .notes-editor { flex: 1; }

  /* Empty state */
  .empty {
    text-align: center; padding: 32px 16px;
    color: var(--muted); font-size: 13px;
  }
  .empty-icon { margin-bottom: 8px; opacity: 0.4; }

  /* Tags for schedule colors */
  .c-amber    { background: #C4956A; }
  .c-teal     { background: #7BA5B5; }
  .c-sage     { background: #8BA68B; }
  .c-lavender { background: #9B8BB5; }
  .c-rose     { background: #B56A5A; }

  /* Page header */
  .page-header {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 24px;
  }
  .page-title {
    font-family: 'DM Serif Display', serif;
    font-size: 26px; color: var(--charcoal);
    display: flex; align-items: center; gap: 10px;
  }
  .page-title small { font-family: 'DM Sans', sans-serif; font-size: 13px; color: var(--muted); font-weight: 400; }

  /* Divider */
  .divider { height: 1px; background: var(--parchment); margin: 16px 0; }

  /* Floating add btn */
  .section-add {
    width: 100%; padding: 9px;
    border: 1.5px dashed var(--stone);
    border-radius: var(--radius-sm);
    font-family: 'DM Sans', sans-serif; font-size: 13px;
    color: var(--muted); background: transparent;
    cursor: pointer; transition: all 0.2s; margin-top: 8px;
    display: flex; align-items: center; justify-content: center; gap: 6px;
  }
  .section-add:hover { border-color: var(--accent); color: var(--accent); background: rgba(139,111,71,0.04); }

  /* Modal overlay */
  .modal-overlay {
    position: fixed; inset: 0; z-index: 200;
    background: rgba(44,40,37,0.45);
    backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
    animation: fadeSlideIn 0.2s ease;
  }
  .modal {
    background: var(--white);
    border-radius: 18px;
    padding: 28px 32px;
    width: 460px; max-width: 95vw;
    box-shadow: var(--shadow-lg);
    animation: scaleIn 0.25s ease;
  }
  .modal-title {
    font-family: 'DM Serif Display', serif;
    font-size: 20px; margin-bottom: 20px; color: var(--charcoal);
  }
  .modal-footer { display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px; }

  /* Responsive */
  @media (max-width: 900px) {
    .grid-2, .grid-3 { grid-template-columns: 1fr; }
    .col-span-2 { grid-column: 1; }
    .hero { flex-direction: column; gap: 20px; }
    .hero-stats { width: 100%; justify-content: space-between; }
    .notes-layout { flex-direction: column; }
    .notes-list { width: 100%; flex-direction: row; overflow-x: auto; padding-bottom: 8px; }
    .note-card { min-width: 200px; }
    .nav-tabs { gap: 2px; }
    .nav-tab span { display: none; }
    .nav-date { display: none; }
    .main { padding: 16px; }
  }
`;

// ─── Sub-components ──────────────────────────────────────────────────────────

// Checkbox (animated)
const Checkbox = ({ checked, onChange }) => (
  <div className={`task-check ${checked ? "checked" : ""}`} onClick={onChange}>
    {checked && (
      <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
        <path d="M1 4.5L4 7.5L10 1.5" stroke="white" strokeWidth="1.75"
          strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray="30" strokeDashoffset="0"
          style={{ animation: "checkmark 0.25s ease forwards" }} />
      </svg>
    )}
  </div>
);

// Modal
const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div className="modal-title" style={{ marginBottom: 0 }}>{title}</div>
          <button className="btn-icon" onClick={onClose}><Icon name="x" size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ─── VIEWS ───────────────────────────────────────────────────────────────────

// Dashboard
const Dashboard = ({ tasks, projects, schedule, notes }) => {
  const done = tasks.filter(t => t.done).length;
  const total = tasks.length;
  const upcoming = schedule.filter(s => !s.done).slice(0, 4);

  return (
    <div>
      <div className="hero">
        <div className="hero-text">
          <h1>Design <em>boldly,</em><br />build deliberately.</h1>
          <p>Your studio workspace — all in one place.</p>
        </div>
        <div className="hero-stats">
          <div className="stat-pill">
            <div className="stat-num">{total}</div>
            <div className="stat-label">Tasks</div>
          </div>
          <div className="stat-pill">
            <div className="stat-num">{projects.length}</div>
            <div className="stat-label">Projects</div>
          </div>
          <div className="stat-pill">
            <div className="stat-num">{notes.length}</div>
            <div className="stat-label">Notes</div>
          </div>
          <div className="stat-pill">
            <div className="stat-num">{total ? Math.round((done / total) * 100) : 0}%</div>
            <div className="stat-label">Done</div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Upcoming tasks */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <span className="icon-wrap"><Icon name="list" size={14} /></span>
              Pending Tasks
            </div>
            <span style={{ fontSize: 12, color: "var(--muted)" }}>{total - done} left</span>
          </div>
          <div className="card-body">
            {tasks.filter(t => !t.done).length === 0
              ? <div className="empty"><div className="empty-icon"><Icon name="check" size={28} /></div>All tasks complete!</div>
              : tasks.filter(t => !t.done).slice(0, 5).map(t => (
                <div key={t.id} className="task-item" style={{ padding: "9px 0" }}>
                  <div className={`task-badge badge-${t.priority}`}>{t.priority}</div>
                  <span className="task-text">{t.text}</span>
                </div>
              ))}
          </div>
        </div>

        {/* Today's schedule */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <span className="icon-wrap"><Icon name="clock" size={14} /></span>
              Today's Schedule
            </div>
            <span style={{ fontSize: 12, color: "var(--muted)" }}>{schedule.length} events</span>
          </div>
          <div className="card-body">
            {upcoming.length === 0
              ? <div className="empty"><div className="empty-icon"><Icon name="sun" size={28} /></div>No events today.</div>
              : upcoming.map(ev => (
                <div key={ev.id} className="schedule-row" style={{ cursor: "default" }}>
                  <span className="schedule-time">{ev.time}</span>
                  <div className={`schedule-bar ${ev.color}`} />
                  <div className="schedule-content">
                    <div className="title">{ev.title}</div>
                    {ev.sub && <div className="sub">{ev.sub}</div>}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Active projects */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <span className="icon-wrap"><Icon name="folder" size={14} /></span>
            Active Projects
          </div>
        </div>
        <div className="card-body">
          {projects.length === 0
            ? <div className="empty"><div className="empty-icon"><Icon name="archive" size={28} /></div>No projects yet.</div>
            : <div className="grid-3">{projects.slice(0, 3).map(p => (
              <div key={p.id} className={`project-card ${p.type}`}>
                <span className={`project-type-badge badge-${p.type}`}>{p.type}</span>
                <div className="project-name">{p.name}</div>
                <div className="project-meta">{p.deadline}</div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${p.progress}%` }} /></div>
                <div className="progress-label"><span>Progress</span><span>{p.progress}%</span></div>
              </div>
            ))}</div>}
        </div>
      </div>
    </div>
  );
};

// Tasks view
const TasksView = ({ tasks, setTasks }) => {
  const [text, setText] = useState("");
  const [priority, setPriority] = useState("medium");
  const [filter, setFilter] = useState("all");

  const add = () => {
    if (!text.trim()) return;
    setTasks(prev => [{ id: uid(), text: text.trim(), done: false, priority, createdAt: Date.now() }, ...prev]);
    setText("");
  };

  const toggle = id => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const remove = id => setTasks(prev => prev.filter(t => t.id !== id));

  const filtered = tasks.filter(t =>
    filter === "all" ? true : filter === "active" ? !t.done : t.done
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <Icon name="list" size={22} />
          Task Manager
          <small>{tasks.filter(t => !t.done).length} remaining</small>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {["all", "active", "done"].map(f => (
            <button key={f} className={`btn btn-ghost btn-sm`}
              style={filter === f ? { background: "var(--parchment)", color: "var(--charcoal)", borderColor: "var(--stone)" } : {}}
              onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="input-row">
            <input className="input" placeholder="Add a new task…" value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === "Enter" && add()} />
            <select className="input" style={{ width: 120 }} value={priority} onChange={e => setPriority(e.target.value)}>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <button className="btn btn-primary" onClick={add}><Icon name="plus" size={15} />Add</button>
          </div>

          {filtered.length === 0
            ? <div className="empty"><div className="empty-icon"><Icon name="star" size={28} /></div>Nothing here yet.</div>
            : filtered.map((t, i) => (
              <div key={t.id} className={`task-item ${t.done ? "done" : ""}`} style={{ animationDelay: `${i * 0.04}s` }}>
                <Checkbox checked={t.done} onChange={() => toggle(t.id)} />
                <span className="task-text">{t.text}</span>
                <span className={`task-badge badge-${t.priority}`}>{t.priority}</span>
                <button className="btn-icon danger" onClick={() => remove(t.id)}><Icon name="trash" size={14} /></button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

// Projects view
const ProjectsView = ({ projects, setProjects }) => {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", type: "studio", deadline: "", progress: 0, desc: "" });

  const save = () => {
    if (!form.name.trim()) return;
    setProjects(prev => [{ ...form, id: uid(), progress: parseInt(form.progress) || 0 }, ...prev]);
    setForm({ name: "", type: "studio", deadline: "", progress: 0, desc: "" });
    setModal(false);
  };

  const remove = id => setProjects(prev => prev.filter(p => p.id !== id));
  const updateProgress = (id, val) => setProjects(prev => prev.map(p => p.id === id ? { ...p, progress: val } : p));

  return (
    <div>
      <div className="page-header">
        <div className="page-title"><Icon name="folder" size={22} />Projects<small>{projects.length} total</small></div>
        <button className="btn btn-primary" onClick={() => setModal(true)}><Icon name="plus" size={15} />New Project</button>
      </div>

      {projects.length === 0
        ? <div className="card"><div className="card-body"><div className="empty"><div className="empty-icon"><Icon name="archive" size={36} /></div>No projects yet. Start one!</div></div></div>
        : <div className="grid-2">
          {projects.map((p, i) => (
            <div key={p.id} className={`card`} style={{ animationDelay: `${i * 0.06}s` }}>
              <div className="card-header">
                <div>
                  <span className={`project-type-badge badge-${p.type}`}>{p.type}</span>
                  <div className="project-name" style={{ fontSize: 16, fontWeight: 600 }}>{p.name}</div>
                </div>
                <button className="btn-icon danger" onClick={() => remove(p.id)}><Icon name="trash" size={14} /></button>
              </div>
              <div className="card-body">
                {p.desc && <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 14, lineHeight: 1.5 }}>{p.desc}</p>}
                {p.deadline && <p style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}><Icon name="clock" size={12} /> Due: {p.deadline}</p>}
                <div className="progress-bar" style={{ height: 7 }}>
                  <div className="progress-fill" style={{ width: `${p.progress}%` }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
                  <input type="range" min="0" max="100" value={p.progress}
                    onChange={e => updateProgress(p.id, parseInt(e.target.value))}
                    style={{ flex: 1, accentColor: "var(--accent)", cursor: "pointer" }} />
                  <span style={{ fontSize: 12.5, color: "var(--accent)", fontWeight: 600, minWidth: 36 }}>{p.progress}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>}

      <Modal open={modal} onClose={() => setModal(false)} title="New Project">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input className="input" placeholder="Project name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <select className="input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
            <option value="studio">Studio</option>
            <option value="freelance">Freelance</option>
            <option value="research">Research</option>
          </select>
          <input className="input" placeholder="Deadline (e.g. May 30, 2025)" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} />
          <textarea className="input" placeholder="Description (optional)" rows={3} value={form.desc}
            style={{ resize: "vertical" }} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} />
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 13, color: "var(--muted)", minWidth: 80 }}>Progress: {form.progress}%</span>
            <input type="range" min="0" max="100" value={form.progress}
              onChange={e => setForm(f => ({ ...f, progress: e.target.value }))}
              style={{ flex: 1, accentColor: "var(--accent)" }} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={save}><Icon name="plus" size={14} />Create</button>
        </div>
      </Modal>
    </div>
  );
};

// Schedule view
const COLORS = ["c-amber", "c-teal", "c-sage", "c-lavender", "c-rose"];
const ScheduleView = ({ schedule, setSchedule }) => {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ time: "", title: "", sub: "", color: "c-amber" });

  const save = () => {
    if (!form.title.trim() || !form.time) return;
    const sorted = [...schedule, { ...form, id: uid(), done: false }]
      .sort((a, b) => a.time.localeCompare(b.time));
    setSchedule(sorted);
    setForm({ time: "", title: "", sub: "", color: "c-amber" });
    setModal(false);
  };

  const remove = id => setSchedule(prev => prev.filter(s => s.id !== id));
  const toggleDone = id => setSchedule(prev => prev.map(s => s.id === id ? { ...s, done: !s.done } : s));

  return (
    <div>
      <div className="page-header">
        <div className="page-title"><Icon name="clock" size={22} />Daily Schedule<small>{today()}</small></div>
        <button className="btn btn-primary" onClick={() => setModal(true)}><Icon name="plus" size={15} />Add Event</button>
      </div>

      <div className="card">
        <div className="card-body">
          {schedule.length === 0
            ? <div className="empty"><div className="empty-icon"><Icon name="sun" size={36} /></div>Your day is clear.</div>
            : schedule.map((ev, i) => (
              <div key={ev.id} className="schedule-row" style={{ animationDelay: `${i * 0.05}s`, opacity: ev.done ? 0.45 : 1 }}>
                <span className="schedule-time">{ev.time}</span>
                <div className={`schedule-bar ${ev.color}`} />
                <div className="schedule-content" style={{ flex: 1 }}>
                  <div className="title" style={{ textDecoration: ev.done ? "line-through" : "none" }}>{ev.title}</div>
                  {ev.sub && <div className="sub">{ev.sub}</div>}
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  <button className={`btn-icon ${ev.done ? "" : "success"}`} onClick={() => toggleDone(ev.id)}>
                    <Icon name="check" size={14} />
                  </button>
                  <button className="btn-icon danger" onClick={() => remove(ev.id)}><Icon name="trash" size={14} /></button>
                </div>
              </div>
            ))}
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Add Event">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input className="input" type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
          <input className="input" placeholder="Event title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          <input className="input" placeholder="Subtitle / location (optional)" value={form.sub} onChange={e => setForm(f => ({ ...f, sub: e.target.value }))} />
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 13, color: "var(--muted)" }}>Color:</span>
            {COLORS.map(c => (
              <div key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                style={{ width: 22, height: 22, borderRadius: "50%", cursor: "pointer",
                  outline: form.color === c ? "3px solid var(--charcoal)" : "none",
                  outlineOffset: 2,
                  background: { "c-amber": "#C4956A", "c-teal": "#7BA5B5", "c-sage": "#8BA68B", "c-lavender": "#9B8BB5", "c-rose": "#B56A5A" }[c] }} />
            ))}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={save}><Icon name="plus" size={14} />Add</button>
        </div>
      </Modal>
    </div>
  );
};

// Notes view
const NotesView = ({ notes, setNotes }) => {
  const [selected, setSelected] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");

  const newNote = () => {
    const note = { id: uid(), title: "Untitled Note", body: "", date: new Date().toLocaleDateString() };
    setNotes(prev => [note, ...prev]);
    open(note);
  };

  const open = note => {
    setSelected(note.id);
    setEditTitle(note.title);
    setEditBody(note.body);
  };

  const save = () => {
    setNotes(prev => prev.map(n => n.id === selected ? { ...n, title: editTitle || "Untitled", body: editBody } : n));
  };

  const remove = id => {
    setNotes(prev => prev.filter(n => n.id !== id));
    if (selected === id) setSelected(null);
  };

  const current = notes.find(n => n.id === selected);

  return (
    <div>
      <div className="page-header">
        <div className="page-title"><Icon name="note" size={22} />Design Notes<small>{notes.length} notes</small></div>
        <button className="btn btn-primary" onClick={newNote}><Icon name="plus" size={15} />New Note</button>
      </div>

      <div className="card">
        <div className="card-body">
          {notes.length === 0
            ? <div className="empty" style={{ padding: "48px 16px" }}><div className="empty-icon"><Icon name="edit" size={36} /></div>Start writing your design ideas.</div>
            : <div className="notes-layout">
              <div className="notes-list">
                {notes.map(n => (
                  <div key={n.id} className={`note-card ${selected === n.id ? "selected" : ""}`} onClick={() => open(n)}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div className="note-title">{n.title || "Untitled"}</div>
                      <button className="btn-icon danger" style={{ marginTop: -2 }} onClick={e => { e.stopPropagation(); remove(n.id); }}>
                        <Icon name="x" size={12} />
                      </button>
                    </div>
                    {n.body && <div className="note-preview">{n.body}</div>}
                    <div className="note-date">{n.date}</div>
                  </div>
                ))}
              </div>

              {current
                ? <div className="notes-editor">
                  <input className="note-editor-title" value={editTitle}
                    onChange={e => { setEditTitle(e.target.value); save(); }}
                    placeholder="Note title…" />
                  <div className="divider" />
                  <textarea className="note-editor" value={editBody}
                    onChange={e => { setEditBody(e.target.value); save(); }}
                    placeholder="Write your design thoughts, sketching ideas, material notes…" />
                </div>
                : <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div className="empty"><div className="empty-icon"><Icon name="edit" size={32} /></div>Select a note to edit.</div>
                </div>}
            </div>}
        </div>
      </div>
    </div>
  );
};

// ─── App Shell ───────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("dashboard");

  const [tasks,    setTasks]    = useLocalStorage("af-tasks",    []);
  const [projects, setProjects] = useLocalStorage("af-projects", []);
  const [schedule, setSchedule] = useLocalStorage("af-schedule", []);
  const [notes,    setNotes]    = useLocalStorage("af-notes",    []);

  const TABS = [
    { id: "dashboard", label: "Dashboard", icon: "home" },
    { id: "tasks",     label: "Tasks",     icon: "list" },
    { id: "projects",  label: "Projects",  icon: "folder" },
    { id: "schedule",  label: "Schedule",  icon: "clock" },
    { id: "notes",     label: "Notes",     icon: "note" },
  ];

  return (
    <>
      <style>{STYLE}</style>

      <nav className="navbar">
        <div className="navbar-logo">
          <span className="logo-dot" />
          Arch<span>Flow</span>
        </div>

        <div className="nav-tabs">
          {TABS.map(t => (
            <button key={t.id} className={`nav-tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              <Icon name={t.icon} size={15} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className="nav-date">
          <Icon name="sun" size={13} />
          {today()}
        </div>
      </nav>

      <main className="main">
        {tab === "dashboard" && <Dashboard tasks={tasks} projects={projects} schedule={schedule} notes={notes} />}
        {tab === "tasks"     && <TasksView tasks={tasks} setTasks={setTasks} />}
        {tab === "projects"  && <ProjectsView projects={projects} setProjects={setProjects} />}
        {tab === "schedule"  && <ScheduleView schedule={schedule} setSchedule={setSchedule} />}
        {tab === "notes"     && <NotesView notes={notes} setNotes={setNotes} />}
      </main>
    </>
  );
}
