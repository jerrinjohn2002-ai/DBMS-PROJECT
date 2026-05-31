import { useState, useEffect, useCallback } from "react";

const API = "http://localhost:5000/api";
const apiFetch = async (path, opts = {}) => {
  const r = await fetch(`${API}${path}`, { headers: { "Content-Type": "application/json" }, ...opts });
  if (!r.ok) throw await r.json();
  return r.json();
};

const MOCK = {
  stats: { total_students: 128, total_events: 24, total_registrations: 342, upcoming_events: 11 },
  students: [
    { id: 1, name: "Aarav Sharma", email: "aarav@college.edu", department: "Computer Science", year: 2 },
    { id: 2, name: "Priya Nair", email: "priya@college.edu", department: "Electronics", year: 3 },
    { id: 3, name: "Rahul Menon", email: "rahul@college.edu", department: "Mechanical", year: 1 },
    { id: 4, name: "Ananya Pillai", email: "ananya@college.edu", department: "Civil", year: 4 },
    { id: 5, name: "Kiran Thomas", email: "kiran@college.edu", department: "Computer Science", year: 2 },
  ],
  events: [
    { id: 1, title: "TechFest 2026", description: "Annual tech festival with hackathons, robotics, and coding competitions.", category: "Tech", location: "Main Auditorium", event_date: "2026-06-15", event_time: "09:00:00", max_participants: 300, status: "upcoming", registered_count: 87 },
    { id: 2, title: "Cultural Night", description: "A celebration of art, music, dance, and drama from across the nation.", category: "Cultural", location: "Open Air Theatre", event_date: "2026-06-20", event_time: "18:00:00", max_participants: 500, status: "upcoming", registered_count: 212 },
    { id: 3, title: "Sports Day", description: "Inter-department sports competition including athletics and cricket.", category: "Sports", location: "College Ground", event_date: "2026-05-30", event_time: "08:00:00", max_participants: 200, status: "upcoming", registered_count: 54 },
    { id: 4, title: "AI & ML Workshop", description: "Hands-on workshop on Artificial Intelligence and Machine Learning basics.", category: "Workshop", location: "CS Lab Block", event_date: "2026-05-20", event_time: "10:00:00", max_participants: 60, status: "upcoming", registered_count: 58 },
    { id: 5, title: "Alumni Meet 2026", description: "Annual alumni gathering and networking event.", category: "Seminar", location: "Seminar Hall", event_date: "2026-07-01", event_time: "11:00:00", max_participants: 150, status: "upcoming", registered_count: 32 },
  ],
  registrations: [
    { id: 1, student_name: "Aarav Sharma", email: "aarav@college.edu", department: "Computer Science", event_title: "TechFest 2026", event_date: "2026-06-15", category: "Tech", registered_at: "2026-05-01T10:00:00" },
    { id: 2, student_name: "Priya Nair", email: "priya@college.edu", department: "Electronics", event_title: "Cultural Night", event_date: "2026-06-20", category: "Cultural", registered_at: "2026-05-02T14:30:00" },
    { id: 3, student_name: "Kiran Thomas", email: "kiran@college.edu", department: "Computer Science", event_title: "AI & ML Workshop", event_date: "2026-05-20", category: "Workshop", registered_at: "2026-05-03T09:15:00" },
  ],
};

const CAT_META = {
  Tech:     { icon: "⚡", color: "#4f8dff", bg: "rgba(79,141,255,0.1)" },
  Cultural: { icon: "🎭", color: "#ff6bdf", bg: "rgba(255,107,223,0.1)" },
  Sports:   { icon: "🏆", color: "#00e5a0", bg: "rgba(0,229,160,0.1)" },
  Workshop: { icon: "🔧", color: "#ffb347", bg: "rgba(255,179,71,0.1)" },
  Seminar:  { icon: "📚", color: "#c084fc", bg: "rgba(192,132,252,0.1)" },
  General:  { icon: "📌", color: "#94a3b8", bg: "rgba(148,163,184,0.1)" },
};
const catMeta = (c) => CAT_META[c] || CAT_META.General;

const DEPTS = ["Computer Science","Electronics","Mechanical","Civil","Chemical","Electrical","Information Technology","Biotechnology"];
const CATS  = ["Tech","Cultural","Sports","Workshop","Seminar","General"];
const STATUS_OPTS = ["upcoming","ongoing","completed","cancelled"];

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  :root{
    --bg:#060914;--s1:#0d1326;--s2:#111c36;--s3:#172040;
    --b1:rgba(255,255,255,0.07);--b2:rgba(255,255,255,0.12);
    --tx:#e2e8f7;--mu:#5a6a8a;
    --ac:#4f8dff;--ac2:#00d4ff;
    --er:#ff4d6d;--ok:#00e5a0;--wn:#ffb347;
    --r:14px;
  }
  body{background:var(--bg);color:var(--tx);font-family:'DM Sans',sans-serif;overflow-x:hidden}
  ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:var(--bg)}::-webkit-scrollbar-thumb{background:var(--s2);border-radius:99px}
  .shell{display:flex;height:100vh;overflow:hidden}
  /* Sidebar */
  .sb{width:220px;flex-shrink:0;background:var(--s1);border-right:1px solid var(--b1);display:flex;flex-direction:column;overflow:hidden}
  .sb-logo{padding:24px 20px 16px;font-family:'Syne',sans-serif;font-size:1.15rem;font-weight:800;letter-spacing:-.04em;background:linear-gradient(135deg,var(--ac),var(--ac2));-webkit-background-clip:text;-webkit-text-fill-color:transparent}
  .sb-logo small{display:block;font-size:.6rem;font-weight:500;-webkit-text-fill-color:#5a7299;letter-spacing:.12em;text-transform:uppercase;margin-top:2px}
  .sb-hr{height:1px;background:var(--b1);margin:0 16px 8px}
  .nav{display:flex;align-items:center;gap:10px;padding:10px 14px;margin:2px 8px;border-radius:10px;cursor:pointer;font-size:.86rem;color:var(--mu);transition:all .2s;position:relative;overflow:hidden}
  .nav::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(79,141,255,.1),transparent);opacity:0;transition:.25s}
  .nav:hover{color:var(--tx)}.nav:hover::before{opacity:1}
  .nav.on{color:#fff;font-weight:500;background:linear-gradient(90deg,rgba(79,141,255,.15),rgba(0,212,255,.04))}
  .nav.on::before{opacity:1}
  .nav.on::after{content:'';position:absolute;left:0;top:25%;bottom:25%;width:3px;background:linear-gradient(180deg,var(--ac),var(--ac2));border-radius:0 3px 3px 0}
  .ni{font-size:1rem;flex-shrink:0}
  .db-pill{margin:auto 16px 16px;padding:9px 12px;border-radius:9px;background:var(--s2);border:1px solid var(--b1);font-size:.72rem;color:var(--mu)}
  .dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--mu);margin-right:6px;vertical-align:middle}
  .dot.on{background:var(--ok);box-shadow:0 0 6px var(--ok);animation:blink 2s infinite}
  @keyframes blink{0%,100%{opacity:1}50%{opacity:.5}}
  /* Main */
  .main{flex:1;overflow-y:auto;padding:28px 30px 60px}
  .ph{margin-bottom:26px}
  .ptitle{font-family:'Syne',sans-serif;font-size:1.9rem;font-weight:800;letter-spacing:-.04em;background:linear-gradient(135deg,#fff 40%,var(--ac2));-webkit-background-clip:text;-webkit-text-fill-color:transparent}
  .psub{color:var(--mu);font-size:.87rem;margin-top:3px}
  /* Stats */
  .sg{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:26px}
  .sc{background:var(--s1);border:1px solid var(--b1);border-radius:var(--r);padding:20px;position:relative;overflow:hidden;transition:transform .3s,box-shadow .3s;animation:fu .5s ease both}
  .sc:hover{transform:translateY(-4px);box-shadow:0 0 30px rgba(79,141,255,.18)}
  .sc::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--c1),var(--c2))}
  .sn{font-family:'Syne',sans-serif;font-size:2.2rem;font-weight:800;letter-spacing:-.04em;background:linear-gradient(135deg,var(--c1),var(--c2));-webkit-background-clip:text;-webkit-text-fill-color:transparent}
  .sl{font-size:.75rem;color:var(--mu);margin-top:4px;text-transform:uppercase;letter-spacing:.08em}
  .si{position:absolute;right:18px;top:18px;font-size:1.5rem;opacity:.3}
  /* Card */
  .card{background:var(--s1);border:1px solid var(--b1);border-radius:var(--r);overflow:hidden;animation:fu .4s ease both}
  .ch{padding:18px 22px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--b1)}
  .ct{font-family:'Syne',sans-serif;font-size:.95rem;font-weight:700}
  /* Table */
  .tw{overflow-x:auto}
  table{width:100%;border-collapse:collapse;font-size:.855rem}
  thead th{padding:11px 18px;text-align:left;font-size:.7rem;font-weight:600;color:var(--mu);text-transform:uppercase;letter-spacing:.1em;border-bottom:1px solid var(--b1)}
  tbody tr{border-bottom:1px solid var(--b1);transition:background .15s}
  tbody tr:last-child{border:none}
  tbody tr:hover{background:rgba(255,255,255,.028)}
  td{padding:13px 18px}
  /* Badge */
  .badge{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:99px;font-size:.7rem;font-weight:600;letter-spacing:.04em;border:1px solid currentColor}
  .bu{color:var(--ac)}.bog{color:var(--ok)}.bc{color:var(--mu)}.bx{color:var(--er)}
  /* Buttons */
  .btn{display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:9px;border:none;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:.83rem;font-weight:500;transition:all .2s;position:relative;overflow:hidden}
  .btn:active{transform:scale(.97)}
  .bp{background:linear-gradient(135deg,var(--ac),#2563eb);color:#fff;box-shadow:0 4px 14px rgba(79,141,255,.28)}
  .bg2{background:var(--s2);color:var(--tx);border:1px solid var(--b2)}
  .bd{background:rgba(255,77,109,.12);color:var(--er);border:1px solid rgba(255,77,109,.28)}
  .bs{background:rgba(0,229,160,.12);color:var(--ok);border:1px solid rgba(0,229,160,.28)}
  .sm{padding:5px 11px;font-size:.76rem;border-radius:7px}
  .btn:hover{filter:brightness(1.12)}
  /* Modal */
  .mo{position:fixed;inset:0;background:rgba(0,0,0,.78);backdrop-filter:blur(10px);z-index:999;display:flex;align-items:center;justify-content:center;animation:fi .2s ease}
  .md{background:var(--s1);border:1px solid var(--b2);border-radius:18px;width:min(500px,93vw);max-height:90vh;overflow-y:auto;padding:26px;animation:si .28s cubic-bezier(.34,1.56,.64,1);box-shadow:0 40px 80px rgba(0,0,0,.55)}
  .mt{font-family:'Syne',sans-serif;font-size:1.15rem;font-weight:800;margin-bottom:22px}
  .fr{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .fg{margin-bottom:14px}
  label{display:block;font-size:.74rem;font-weight:500;color:var(--mu);margin-bottom:5px;text-transform:uppercase;letter-spacing:.06em}
  input,select,textarea{width:100%;background:var(--s2);border:1px solid var(--b2);border-radius:9px;padding:9px 13px;color:var(--tx);font-family:'DM Sans',sans-serif;font-size:.88rem;outline:none;transition:border-color .2s,box-shadow .2s}
  input:focus,select:focus,textarea:focus{border-color:var(--ac);box-shadow:0 0 0 3px rgba(79,141,255,.14)}
  select option{background:var(--s1)}
  textarea{resize:vertical;min-height:72px}
  /* Search */
  .sw{position:relative}
  .sw input{padding-left:36px}
  .si2{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--mu);pointer-events:none;font-size:.95rem}
  /* Events grid */
  .eg{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}
  .ec{background:var(--s1);border:1px solid var(--b1);border-radius:var(--r);overflow:hidden;transition:transform .3s,box-shadow .3s;animation:fu .4s ease both}
  .ec:hover{transform:translateY(-5px);box-shadow:0 18px 46px rgba(0,0,0,.38)}
  .ect{padding:18px 18px 13px;border-bottom:1px solid var(--b1)}
  .ecat{display:flex;align-items:center;gap:5px;font-size:.72rem;font-weight:700;margin-bottom:8px;letter-spacing:.06em;text-transform:uppercase}
  .etit{font-family:'Syne',sans-serif;font-size:1rem;font-weight:700;margin-bottom:5px;line-height:1.3}
  .edsc{font-size:.8rem;color:var(--mu);line-height:1.5}
  .ecb{padding:13px 18px}
  .em{display:flex;flex-wrap:wrap;gap:8px;font-size:.76rem;color:var(--mu);margin-bottom:11px}
  .pb{background:var(--s2);border-radius:99px;height:5px;margin-bottom:10px;overflow:hidden}
  .pbf{height:100%;border-radius:99px;transition:width .8s cubic-bezier(.34,1.2,.64,1)}
  .ea{display:flex;align-items:center;gap:8px}
  /* Toast */
  .tc{position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:9px}
  .toast{background:var(--s2);border:1px solid var(--b2);border-radius:12px;padding:12px 16px;font-size:.83rem;max-width:300px;display:flex;align-items:center;gap:9px;animation:sir .35s cubic-bezier(.34,1.56,.64,1);box-shadow:0 10px 28px rgba(0,0,0,.35)}
  /* Filter bar */
  .fb{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin-bottom:20px}
  /* Tabs */
  .tabs{display:flex;gap:3px;background:var(--s1);border:1px solid var(--b1);border-radius:11px;padding:4px;width:fit-content;flex-wrap:wrap}
  .tab{padding:6px 13px;border-radius:8px;cursor:pointer;font-size:.82rem;font-weight:500;color:var(--mu);transition:all .2s}
  .tab.on{background:var(--s2);color:var(--tx);border:1px solid var(--b2)}
  /* Empty */
  .empty{text-align:center;padding:50px 20px;color:var(--mu)}
  .ei{font-size:2.6rem;margin-bottom:10px;opacity:.45}
  /* Keyframes */
  @keyframes fu{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
  @keyframes fi{from{opacity:0}to{opacity:1}}
  @keyframes si{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:none}}
  @keyframes sir{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}
  .d1{animation-delay:.05s}.d2{animation-delay:.1s}.d3{animation-delay:.15s}.d4{animation-delay:.2s}
`;

const injectCSS = () => {
  if (document.getElementById("sems")) return;
  const el = document.createElement("style");
  el.id = "sems";
  el.textContent = css;
  document.head.appendChild(el);
};

// Animated counter
const Counter = ({ target }) => {
  const [v, setV] = useState(0);
  useEffect(() => {
    let cur = 0;
    const step = Math.max(1, Math.ceil(target / 40));
    const t = setInterval(() => {
      cur = Math.min(cur + step, target);
      setV(cur);
      if (cur >= target) clearInterval(t);
    }, 24);
    return () => clearInterval(t);
  }, [target]);
  return <>{v}</>;
};

// Toast hook
const useToast = () => {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((msg, type = "info") => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  }, []);
  return { toasts, add };
};

const TICONS = { success: "✅", error: "❌", info: "ℹ️", warn: "⚠️" };

// Modal
const Modal = ({ title, onClose, children }) => (
  <div className="mo" onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="md">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div className="mt">{title}</div>
        <button className="btn bg2 sm" onClick={onClose}>✕</button>
      </div>
      {children}
    </div>
  </div>
);

// Student Form
const StudentForm = ({ init = {}, onSave, onClose }) => {
  const [f, setF] = useState({ name: "", email: "", department: "", year: 1, ...init });
  const s = k => e => setF(p => ({ ...p, [k]: e.target.value }));
  return <>
    <div className="fr">
      <div className="fg"><label>Full Name</label><input value={f.name} onChange={s("name")} placeholder="e.g. Aarav Sharma" /></div>
      <div className="fg"><label>Email</label><input value={f.email} onChange={s("email")} placeholder="student@college.edu" /></div>
    </div>
    <div className="fr">
      <div className="fg"><label>Department</label>
        <select value={f.department} onChange={s("department")}>
          <option value="">Select…</option>
          {DEPTS.map(d => <option key={d}>{d}</option>)}
        </select>
      </div>
      <div className="fg"><label>Year</label>
        <select value={f.year} onChange={s("year")}>
          {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
        </select>
      </div>
    </div>
    <div style={{ display: "flex", gap: 9, marginTop: 6 }}>
      <button className="btn bp" onClick={() => onSave(f)}>💾 Save</button>
      <button className="btn bg2" onClick={onClose}>Cancel</button>
    </div>
  </>;
};

// Event Form
const EventForm = ({ init = {}, onSave, onClose }) => {
  const [f, setF] = useState({ title: "", description: "", category: "Tech", location: "", event_date: "", event_time: "09:00", max_participants: 100, status: "upcoming", ...init });
  const s = k => e => setF(p => ({ ...p, [k]: e.target.value }));
  return <>
    <div className="fg"><label>Event Title</label><input value={f.title} onChange={s("title")} placeholder="e.g. TechFest 2026" /></div>
    <div className="fg"><label>Description</label><textarea value={f.description} onChange={s("description")} /></div>
    <div className="fr">
      <div className="fg"><label>Category</label><select value={f.category} onChange={s("category")}>{CATS.map(c => <option key={c}>{c}</option>)}</select></div>
      <div className="fg"><label>Status</label><select value={f.status} onChange={s("status")}>{STATUS_OPTS.map(x => <option key={x}>{x}</option>)}</select></div>
    </div>
    <div className="fg"><label>Location</label><input value={f.location} onChange={s("location")} placeholder="e.g. Main Auditorium" /></div>
    <div className="fr">
      <div className="fg"><label>Date</label><input type="date" value={f.event_date} onChange={s("event_date")} /></div>
      <div className="fg"><label>Time</label><input type="time" value={f.event_time} onChange={s("event_time")} /></div>
    </div>
    <div className="fg"><label>Max Participants</label><input type="number" value={f.max_participants} onChange={s("max_participants")} min={1} /></div>
    <div style={{ display: "flex", gap: 9, marginTop: 6 }}>
      <button className="btn bp" onClick={() => onSave(f)}>💾 Save Event</button>
      <button className="btn bg2" onClick={onClose}>Cancel</button>
    </div>
  </>;
};

// Register Form
const RegForm = ({ students, events, onSave, onClose }) => {
  const [sid, setSid] = useState(""); const [eid, setEid] = useState("");
  return <>
    <div className="fg"><label>Student</label>
      <select value={sid} onChange={e => setSid(e.target.value)}>
        <option value="">Choose student…</option>
        {students.map(s => <option key={s.id} value={s.id}>{s.name} — {s.department}</option>)}
      </select>
    </div>
    <div className="fg"><label>Event</label>
      <select value={eid} onChange={e => setEid(e.target.value)}>
        <option value="">Choose event…</option>
        {events.map(e => <option key={e.id} value={e.id}>{e.title} ({e.event_date})</option>)}
      </select>
    </div>
    <div style={{ display: "flex", gap: 9, marginTop: 6 }}>
      <button className="btn bs" onClick={() => onSave({ student_id: +sid, event_id: +eid })}>✅ Register</button>
      <button className="btn bg2" onClick={onClose}>Cancel</button>
    </div>
  </>;
};

// Dashboard
const Dashboard = ({ stats, events }) => {
  const cards = [
    { l: "Total Students", v: stats.total_students, i: "🎓", c1: "#4f8dff", c2: "#00d4ff" },
    { l: "Total Events", v: stats.total_events, i: "📅", c1: "#ff6bdf", c2: "#c084fc" },
    { l: "Registrations", v: stats.total_registrations, i: "📋", c1: "#00e5a0", c2: "#00d4ff" },
    { l: "Upcoming", v: stats.upcoming_events, i: "🚀", c1: "#ffb347", c2: "#ff6bdf" },
  ];
  return <>
    <div className="ph"><div className="ptitle">Dashboard</div><div className="psub">Welcome back — here's what's happening on campus</div></div>
    <div className="sg">
      {cards.map((c, i) => (
        <div key={c.l} className={`sc d${i+1}`} style={{ "--c1": c.c1, "--c2": c.c2 }}>
          <div className="si">{c.i}</div>
          <div className="sn"><Counter target={c.v} /></div>
          <div className="sl">{c.l}</div>
        </div>
      ))}
    </div>
    <div className="card">
      <div className="ch"><div className="ct">📅 Upcoming Events</div></div>
      <div className="eg" style={{ padding: 18 }}>
        {events.filter(e => e.status === "upcoming").slice(0, 6).map((ev, i) => <EventCard key={ev.id} ev={ev} delay={i * 0.07} />)}
      </div>
    </div>
  </>;
};

const EventCard = ({ ev, delay = 0, onEdit, onDelete, compact }) => {
  const m = catMeta(ev.category);
  const pct = Math.min(100, Math.round(((ev.registered_count || 0) / ev.max_participants) * 100));
  const stBadge = { upcoming: "bu", ongoing: "bog", completed: "bc", cancelled: "bx" }[ev.status] || "bc";
  return (
    <div className="ec" style={{ animationDelay: `${delay}s` }}>
      <div className="ect">
        <div className="ecat" style={{ color: m.color }}>{m.icon} {ev.category}</div>
        <div className="etit">{ev.title}</div>
        <div className="edsc">{(ev.description || "").slice(0, 85)}{ev.description?.length > 85 ? "…" : ""}</div>
      </div>
      <div className="ecb">
        <div className="em">
          {ev.location && <span>📍 {ev.location}</span>}
          <span>🗓 {ev.event_date}</span>
          {ev.event_time && <span>🕐 {ev.event_time?.slice(0, 5)}</span>}
        </div>
        <div className="pb"><div className="pbf" style={{ width: `${pct}%`, background: `linear-gradient(90deg,${m.color}88,${m.color})` }} /></div>
        <div style={{ fontSize: ".74rem", color: "var(--mu)", marginBottom: 11 }}>{ev.registered_count || 0}/{ev.max_participants} ({pct}%)</div>
        <div className="ea">
          <span className={`badge ${stBadge}`}>{ev.status}</span>
          {!compact && onEdit && <><button className="btn bg2 sm" style={{ marginLeft: "auto" }} onClick={() => onEdit(ev)}>✏️</button><button className="btn bd sm" onClick={() => onDelete(ev.id)}>🗑</button></>}
        </div>
      </div>
    </div>
  );
};

// Students Page
const StudentsPage = ({ students, onAdd, onEdit, onDelete }) => {
  const [q, setQ] = useState(""); const [modal, setModal] = useState(null);
  const f = students.filter(s => [s.name, s.email, s.department].some(v => v?.toLowerCase().includes(q.toLowerCase())));
  return <>
    <div className="ph"><div className="ptitle">Students</div><div className="psub">Manage student records</div></div>
    <div className="fb">
      <div className="sw" style={{ flex: 1, maxWidth: 320 }}><span className="si2">🔍</span><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search students…" /></div>
      <button className="btn bp" onClick={() => setModal("add")}>＋ Add Student</button>
    </div>
    <div className="card"><div className="tw"><table>
      <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Department</th><th>Year</th><th>Actions</th></tr></thead>
      <tbody>
        {f.length === 0 && <tr><td colSpan={6}><div className="empty"><div className="ei">👤</div>No students found</div></td></tr>}
        {f.map((s, i) => (
          <tr key={s.id} style={{ animationDelay: `${i * .035}s` }}>
            <td style={{ color: "var(--mu)", fontSize: ".76rem" }}>{s.id}</td>
            <td><strong>{s.name}</strong></td>
            <td style={{ color: "var(--mu)" }}>{s.email}</td>
            <td><span className="badge bu" style={{ borderColor: "rgba(79,141,255,.25)" }}>{s.department}</span></td>
            <td style={{ color: "var(--mu)" }}>Yr {s.year}</td>
            <td><div style={{ display: "flex", gap: 6 }}>
              <button className="btn bg2 sm" onClick={() => setModal(s)}>✏️ Edit</button>
              <button className="btn bd sm" onClick={() => onDelete(s.id)}>🗑</button>
            </div></td>
          </tr>
        ))}
      </tbody>
    </table></div></div>
    {modal === "add" && <Modal title="Add Student" onClose={() => setModal(null)}><StudentForm onSave={d => { onAdd(d); setModal(null); }} onClose={() => setModal(null)} /></Modal>}
    {modal && modal.id && <Modal title="Edit Student" onClose={() => setModal(null)}><StudentForm init={modal} onSave={d => { onEdit(modal.id, d); setModal(null); }} onClose={() => setModal(null)} /></Modal>}
  </>;
};

// Events Page
const EventsPage = ({ events, onAdd, onEdit, onDelete }) => {
  const [q, setQ] = useState(""); const [cat, setCat] = useState("All"); const [view, setView] = useState("grid"); const [modal, setModal] = useState(null);
  const f = events.filter(e => {
    const mq = [e.title, e.description, e.location].some(v => v?.toLowerCase().includes(q.toLowerCase()));
    const mc = cat === "All" || e.category === cat;
    return mq && mc;
  });
  return <>
    <div className="ph"><div className="ptitle">Events</div><div className="psub">Plan, manage and track campus events</div></div>
    <div className="fb">
      <div className="sw" style={{ flex: 1, maxWidth: 300 }}><span className="si2">🔍</span><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search events…" /></div>
      <div className="tabs">{["All", ...CATS].map(c => <div key={c} className={`tab${cat === c ? " on" : ""}`} onClick={() => setCat(c)}>{c}</div>)}</div>
      <div style={{ display: "flex", gap: 5 }}>
        <button className={`btn bg2 sm`} onClick={() => setView("grid")} style={view === "grid" ? { borderColor: "var(--ac)", color: "var(--ac)" } : {}}>▦</button>
        <button className={`btn bg2 sm`} onClick={() => setView("table")} style={view === "table" ? { borderColor: "var(--ac)", color: "var(--ac)" } : {}}>☰</button>
      </div>
      <button className="btn bp" onClick={() => setModal("add")}>＋ Add Event</button>
    </div>
    {view === "grid"
      ? <div className="eg">{f.length === 0 ? <div className="empty" style={{ gridColumn: "1/-1" }}><div className="ei">📅</div>No events</div> : f.map((ev, i) => <EventCard key={ev.id} ev={ev} delay={i * .06} onEdit={setModal} onDelete={onDelete} />)}</div>
      : <div className="card"><div className="tw"><table>
          <thead><tr><th>Title</th><th>Category</th><th>Date</th><th>Location</th><th>Slots</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{f.map(ev => {
            const m = catMeta(ev.category); const stBadge = { upcoming: "bu", ongoing: "bog", completed: "bc", cancelled: "bx" }[ev.status] || "bc";
            return <tr key={ev.id}>
              <td><strong>{ev.title}</strong></td>
              <td style={{ color: m.color }}>{m.icon} {ev.category}</td>
              <td>{ev.event_date}</td>
              <td style={{ color: "var(--mu)" }}>{ev.location}</td>
              <td>{ev.registered_count || 0}/{ev.max_participants}</td>
              <td><span className={`badge ${stBadge}`}>{ev.status}</span></td>
              <td><div style={{ display: "flex", gap: 6 }}><button className="btn bg2 sm" onClick={() => setModal(ev)}>✏️</button><button className="btn bd sm" onClick={() => onDelete(ev.id)}>🗑</button></div></td>
            </tr>;
          })}</tbody>
        </table></div></div>
    }
    {modal === "add" && <Modal title="Add Event" onClose={() => setModal(null)}><EventForm onSave={d => { onAdd(d); setModal(null); }} onClose={() => setModal(null)} /></Modal>}
    {modal && modal.id && <Modal title="Edit Event" onClose={() => setModal(null)}><EventForm init={modal} onSave={d => { onEdit(modal.id, d); setModal(null); }} onClose={() => setModal(null)} /></Modal>}
  </>;
};

// Registrations Page
const RegsPage = ({ registrations, students, events, onReg, onCancel }) => {
  const [modal, setModal] = useState(false); const [q, setQ] = useState("");
  const f = registrations.filter(r => [r.student_name, r.event_title, r.department].some(v => v?.toLowerCase().includes(q.toLowerCase())));
  return <>
    <div className="ph"><div className="ptitle">Registrations</div><div className="psub">Track student event enrollments</div></div>
    <div className="fb">
      <div className="sw" style={{ flex: 1, maxWidth: 320 }}><span className="si2">🔍</span><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search…" /></div>
      <button className="btn bs" onClick={() => setModal(true)}>＋ New Registration</button>
    </div>
    <div className="card"><div className="tw"><table>
      <thead><tr><th>Student</th><th>Dept</th><th>Event</th><th>Category</th><th>Date</th><th>Registered</th><th>Action</th></tr></thead>
      <tbody>
        {f.length === 0 && <tr><td colSpan={7}><div className="empty"><div className="ei">📋</div>No registrations</div></td></tr>}
        {f.map((r, i) => {
          const m = catMeta(r.category);
          return <tr key={r.id} style={{ animationDelay: `${i * .03}s` }}>
            <td><div style={{ fontWeight: 600 }}>{r.student_name}</div><div style={{ fontSize: ".73rem", color: "var(--mu)" }}>{r.email}</div></td>
            <td><span className="badge bu" style={{ borderColor: "rgba(79,141,255,.22)" }}>{r.department}</span></td>
            <td><strong>{r.event_title}</strong></td>
            <td style={{ color: m.color }}>{m.icon} {r.category}</td>
            <td>{r.event_date}</td>
            <td style={{ color: "var(--mu)", fontSize: ".78rem" }}>{new Date(r.registered_at).toLocaleDateString()}</td>
            <td><button className="btn bd sm" onClick={() => onCancel(r.id)}>❌ Cancel</button></td>
          </tr>;
        })}
      </tbody>
    </table></div></div>
    {modal && <Modal title="New Registration" onClose={() => setModal(false)}><RegForm students={students} events={events} onSave={d => { onReg(d); setModal(false); }} onClose={() => setModal(false)} /></Modal>}
  </>;
};

// ── ROOT ──────────────────────────────────────────────────────────────────────
export default function App() {
  injectCSS();
  const { toasts, add: toast } = useToast();
  const [page, setPage] = useState("dashboard");
  const [dbStatus, setDbStatus] = useState("offline");
  const [stats, setStats] = useState(MOCK.stats);
  const [students, setStudents] = useState(MOCK.students);
  const [events, setEvents] = useState(MOCK.events);
  const [regs, setRegs] = useState(MOCK.registrations);

  useEffect(() => {
    (async () => {
      try {
        await apiFetch("/health");
        setDbStatus("connected");
        const [st, ev, rg, ss] = await Promise.all([apiFetch("/students"), apiFetch("/events"), apiFetch("/registrations"), apiFetch("/stats")]);
        setStudents(st); setEvents(ev); setRegs(rg); setStats(ss);
        toast("MySQL database connected!", "success");
      } catch {
        setDbStatus("offline");
        toast("Demo mode — start backend to use MySQL", "warn");
      }
    })();
  }, []);

  const refetch = async () => {
    if (dbStatus !== "connected") return;
    const [st, ev, rg, ss] = await Promise.all([apiFetch("/students"), apiFetch("/events"), apiFetch("/registrations"), apiFetch("/stats")]);
    setStudents(st); setEvents(ev); setRegs(rg); setStats(ss);
  };

  const addStudent = async d => {
    if (dbStatus === "connected") { try { await apiFetch("/students", { method: "POST", body: JSON.stringify(d) }); await refetch(); } catch (e) { toast(e.error || "Error", "error"); return; } }
    else setStudents(p => [...p, { ...d, id: Date.now() }]);
    toast("Student added!", "success");
  };
  const editStudent = async (id, d) => {
    if (dbStatus === "connected") { try { await apiFetch(`/students/${id}`, { method: "PUT", body: JSON.stringify(d) }); await refetch(); } catch (e) { toast(e.error || "Error", "error"); return; } }
    else setStudents(p => p.map(s => s.id === id ? { ...s, ...d } : s));
    toast("Student updated!", "success");
  };
  const delStudent = async id => {
    if (!window.confirm("Delete this student?")) return;
    if (dbStatus === "connected") { try { await apiFetch(`/students/${id}`, { method: "DELETE" }); await refetch(); } catch (e) { toast(e.error || "Error", "error"); return; } }
    else setStudents(p => p.filter(s => s.id !== id));
    toast("Deleted", "info");
  };
  const addEvent = async d => {
    if (dbStatus === "connected") { try { await apiFetch("/events", { method: "POST", body: JSON.stringify(d) }); await refetch(); } catch (e) { toast(e.error || "Error", "error"); return; } }
    else setEvents(p => [...p, { ...d, id: Date.now(), registered_count: 0 }]);
    toast("Event created!", "success");
  };
  const editEvent = async (id, d) => {
    if (dbStatus === "connected") { try { await apiFetch(`/events/${id}`, { method: "PUT", body: JSON.stringify(d) }); await refetch(); } catch (e) { toast(e.error || "Error", "error"); return; } }
    else setEvents(p => p.map(e => e.id === id ? { ...e, ...d } : e));
    toast("Event updated!", "success");
  };
  const delEvent = async id => {
    if (!window.confirm("Delete this event?")) return;
    if (dbStatus === "connected") { try { await apiFetch(`/events/${id}`, { method: "DELETE" }); await refetch(); } catch (e) { toast(e.error || "Error", "error"); return; } }
    else setEvents(p => p.filter(e => e.id !== id));
    toast("Deleted", "info");
  };
  const doRegister = async d => {
    if (!d.student_id || !d.event_id) { toast("Select both student and event", "warn"); return; }
    if (dbStatus === "connected") {
      try { await apiFetch("/registrations", { method: "POST", body: JSON.stringify(d) }); await refetch(); }
      catch (e) { toast(e.error || "Already registered!", "error"); return; }
    } else {
      const s = students.find(x => x.id === d.student_id), ev = events.find(x => x.id === d.event_id);
      if (!s || !ev) return;
      const dup = regs.find(r => r.student_name === s.name && r.event_title === ev.title);
      if (dup) { toast("Already registered!", "error"); return; }
      setRegs(p => [...p, { id: Date.now(), student_name: s.name, email: s.email, department: s.department, event_title: ev.title, event_date: ev.event_date, category: ev.category, registered_at: new Date().toISOString() }]);
    }
    toast("Registered successfully!", "success");
  };
  const cancelReg = async id => {
    if (!window.confirm("Cancel registration?")) return;
    if (dbStatus === "connected") { try { await apiFetch(`/registrations/${id}`, { method: "DELETE" }); await refetch(); } catch (e) { toast(e.error || "Error", "error"); return; } }
    else setRegs(p => p.filter(r => r.id !== id));
    toast("Registration cancelled", "info");
  };

  const NAV = [
    { id: "dashboard", label: "Dashboard", icon: "⬡" },
    { id: "events", label: "Events", icon: "📅" },
    { id: "students", label: "Students", icon: "🎓" },
    { id: "registrations", label: "Registrations", icon: "📋" },
  ];

  return (
    <div className="shell">
      <nav className="sb">
        <div className="sb-logo">SEMS<small>Student Event Management</small></div>
        <div className="sb-hr" />
        {NAV.map(n => (
          <div key={n.id} className={`nav${page === n.id ? " on" : ""}`} onClick={() => setPage(n.id)}>
            <span className="ni">{n.icon}</span>{n.label}
          </div>
        ))}
        <div className="db-pill">
          <span className={`dot${dbStatus === "connected" ? " on" : ""}`} />
          {dbStatus === "connected" ? "MySQL Connected" : "Demo Mode"}
          {dbStatus === "offline" && <div style={{ fontSize: ".68rem", opacity: .6, marginTop: 3 }}>Start backend to connect</div>}
        </div>
      </nav>

      <main className="main">
        {page === "dashboard"     && <Dashboard stats={stats} events={events} />}
        {page === "students"      && <StudentsPage students={students} onAdd={addStudent} onEdit={editStudent} onDelete={delStudent} />}
        {page === "events"        && <EventsPage events={events} onAdd={addEvent} onEdit={editEvent} onDelete={delEvent} />}
        {page === "registrations" && <RegsPage registrations={regs} students={students} events={events} onReg={doRegister} onCancel={cancelReg} />}
      </main>

      <div className="tc">
        {toasts.map(t => <div key={t.id} className="toast"><span>{TICONS[t.type]}</span><span>{t.msg}</span></div>)}
      </div>
    </div>
  );
}
