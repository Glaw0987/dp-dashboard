import { useState, useEffect } from "react";
import { CheckSquare, Square, Plus, MapPin, X, Zap, Loader, Trash2 } from "lucide-react";

// ── Design tokens ────────────────────────────────────────────────
const C = {
  bg:           '#09182A',
  surface:      '#0F2138',
  surfaceHover: '#152D4A',
  border:       '#1A3558',
  borderFaint:  '#112035',
  accent:       '#F0B429',
  blue:         '#4BAFD6',
  textPrimary:  '#D0DCE8',
  textSecondary:'#7A96B0',
  textDim:      '#334E68',
  success:      '#27AE60',
  warning:      '#E67E22',
  danger:       '#C0392B',
  purple:       '#8E44AD',
};

const PRIORITY = {
  high:   { color: '#C0392B', label: 'HIGH' },
  medium: { color: '#E67E22', label: 'MED'  },
  low:    { color: '#334E68', label: 'LOW'  },
};

const STATUS = {
  'in-progress': { label: 'In Progress', color: '#4BAFD6' },
  'planning':    { label: 'Planning',    color: '#8E44AD' },
  'punch-list':  { label: 'Punch List',  color: '#E67E22' },
  'complete':    { label: 'Complete',    color: '#27AE60' },
};

// ── Mock data ────────────────────────────────────────────────────
const EMAILS = [
  { id: 1, from: 'Sarah Kim',      initials: 'SK', subject: 'URGENT: Station 7 delivery rescheduled',   body: 'Hi Andy, the furniture delivery for the 4th floor Meridian job has been pushed from Thursday to Monday. The crew needs to be notified ASAP and we may need to adjust the walk-through date with the client. Can you handle the coordination?',                                                                                                        time: '8:42 AM',   priority: 'high',   read: false },
  { id: 2, from: 'Mike Torres',    initials: 'MT', subject: 'Invoice #4821 approved',                   body: "Just wanted to let you know invoice #4821 for the WakeMed Clinic B project has been approved and will be processed by end of week. Thanks for getting all the documentation in on time. Let me know if you need anything else from finance.",                                                                                                          time: '7:15 AM',   priority: 'normal', read: false },
  { id: 3, from: 'Meridian Corp',  initials: 'MC', subject: 'Walk-through feedback — mostly positive',  body: 'The executive walk-through went well overall. A few punch list items: 2 chairs in Conference Room B have fabric mismatches, and the cable management on the sit-stand desks near the east windows needs to be redone. Client is happy overall — great install team.',                                                                               time: 'Yesterday', priority: 'normal', read: true  },
  { id: 4, from: 'Warehouse',      initials: 'WH', subject: 'Ergotron arms — backordered 3 weeks',      body: 'The Ergotron LX arms for job #882 (BlueCross expansion) are backordered. Expected availability is mid-July. You need to either source an alternative or adjust the install schedule. Let me know how you want to handle — I can pull a list of comparable arms we have in stock if that helps.',                                                      time: 'Mon',       priority: 'high',   read: false },
  { id: 5, from: 'Duncan Parnell', initials: 'DP', subject: 'Q3 Project Assignments',                   body: "Q3 schedules are locked. You're assigned to lead the NC State Admin refresh and support the BlueCross expansion. Full details in the attached schedule. Required check-in call this Friday at 9am — attendance mandatory.",                                                                                                                          time: 'Mon',       priority: 'low',    read: true  },
];

const PROJECTS = [
  { id: 1, name: 'Meridian Corp HQ',    location: 'Raleigh, NC',    status: 'in-progress', pct: 72,  due: 'Jul 12', items: 48,  phase: 'Installation' },
  { id: 2, name: 'BlueCross Expansion', location: 'Charlotte, NC',  status: 'planning',    pct: 15,  due: 'Aug 3',  items: 120, phase: 'Pre-Install'  },
  { id: 3, name: 'WakeMed Clinic B',    location: 'Cary, NC',       status: 'punch-list',  pct: 91,  due: 'Jun 30', items: 22,  phase: 'Punch List'   },
  { id: 4, name: 'NC State Admin',      location: 'Raleigh, NC',    status: 'complete',    pct: 100, due: 'Jun 14', items: 67,  phase: 'Complete'     },
];

const INITIAL_TASKS = [
  { id: 1, text: 'Confirm delivery rescheduling — Meridian 4th floor', priority: 'high',   done: false },
  { id: 2, text: 'Review punch list — WakeMed Clinic B',               priority: 'high',   done: false },
  { id: 3, text: 'Source Ergotron alternative for BlueCross (#882)',    priority: 'medium', done: false },
  { id: 4, text: 'Send Q3 availability to Mike Torres',                 priority: 'medium', done: false },
  { id: 5, text: 'Update project tracker after Friday walk-through',    priority: 'low',    done: false },
];

// ── Sub-components ───────────────────────────────────────────────

function SectionLabel({ text, badge }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
      <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:11, fontWeight:700, letterSpacing:'0.1em', color:C.textSecondary, textTransform:'uppercase' }}>
        {text}
      </span>
      {badge && <span style={{ fontSize:11, color:C.textDim }}>{badge}</span>}
    </div>
  );
}

function Divider() {
  return <div style={{ height:1, background:C.borderFaint }} />;
}

function TaskRow({ task, onToggle, onDelete }) {
  const p = PRIORITY[task.priority];
  return (
    <div style={{
      display:'flex', alignItems:'center', gap:10,
      padding:'10px 14px',
      borderBottom:`1px solid ${C.borderFaint}`,
      opacity: task.done ? 0.4 : 1,
    }}>
      <button onClick={() => onToggle(task.id)}
        style={{ background:'none', border:'none', cursor:'pointer', padding:0, flexShrink:0, display:'flex' }}>
        {task.done
          ? <CheckSquare size={15} color={C.success} />
          : <Square      size={15} color={C.textDim} />}
      </button>
      <span style={{ fontSize:13, flex:1, color:task.done ? C.textDim : C.textPrimary, textDecoration:task.done?'line-through':'none', lineHeight:1.4 }}>
        {task.text}
      </span>
      {!task.done && (
        <span style={{ fontSize:9, fontWeight:700, color:p.color, fontFamily:"'Space Grotesk',sans-serif", letterSpacing:'0.07em', flexShrink:0 }}>
          {p.label}
        </span>
      )}
      <button onClick={() => onDelete(task.id)}
        style={{ background:'none', border:'none', cursor:'pointer', padding:0, flexShrink:0, opacity:0.35, display:'flex' }}>
        <Trash2 size={12} color={C.textSecondary} />
      </button>
    </div>
  );
}

// ── Main component ───────────────────────────────────────────────

export default function Dashboard() {
  const [now,          setNow]          = useState(new Date());
  const [emails,       setEmails]       = useState(EMAILS);
  const [tasks,        setTasks]        = useState(INITIAL_TASKS);
  const [newTask,      setNewTask]      = useState('');
  const [newPriority,  setNewPriority]  = useState('medium');
  const [notes,        setNotes]        = useState('');
  const [selected,     setSelected]     = useState(null);
  const [aiResult,     setAiResult]     = useState(null);
  const [aiLoading,    setAiLoading]    = useState(false);
  const [initialized,  setInitialized]  = useState(false);

  // Clock
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  // Load persisted data
  useEffect(() => {
    (async () => {
      try { const r = await window.storage.get('dp-tasks'); if (r) setTasks(JSON.parse(r.value)); } catch {}
      try { const r = await window.storage.get('dp-notes'); if (r) setNotes(r.value); } catch {}
      setInitialized(true);
    })();
  }, []);

  useEffect(() => {
    if (!initialized) return;
    window.storage.set('dp-tasks', JSON.stringify(tasks)).catch(() => {});
  }, [tasks, initialized]);

  useEffect(() => {
    if (!initialized) return;
    window.storage.set('dp-notes', notes).catch(() => {});
  }, [notes, initialized]);

  // Actions
  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks(p => [{ id: Date.now(), text: newTask.trim(), priority: newPriority, done: false }, ...p]);
    setNewTask('');
  };
  const toggleTask = id => setTasks(p => p.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTask = id => setTasks(p => p.filter(t => t.id !== id));

  const openEmail = (email) => {
    setSelected(email);
    setAiResult(null);
    setEmails(p => p.map(e => e.id === email.id ? { ...e, read: true } : e));
  };

  const analyzeEmail = async () => {
    if (!selected || aiLoading) return;
    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `You are a sharp assistant for Andy, a furniture installation project manager at Duncan Parnell in NC. Analyze this email concisely and respond ONLY with valid JSON (no markdown fences, no extra text):

{"summary":"2-3 sentences: what this email is about and why it matters to Andy","urgency":"high|medium|low","action_items":["first concrete action Andy should take","second action if needed"],"suggested_reply":"a brief, professional reply draft"}

From: ${selected.from}
Subject: ${selected.subject}
Body: ${selected.body}`
          }]
        })
      });
      const data = await res.json();
      const text  = (data.content || []).map(b => b.text || '').join('');
      const clean = text.replace(/```json|```/g, '').trim();
      setAiResult(JSON.parse(clean));
    } catch {
      setAiResult({ error: true });
    } finally {
      setAiLoading(false);
    }
  };

  // Helpers
  const fmtTime = d => d.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
  const fmtDate = d => d.toLocaleDateString([], { weekday:'long', month:'long', day:'numeric' });
  const greeting = () => { const h = now.getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

  const unread     = emails.filter(e => !e.read).length;
  const openTasks  = tasks.filter(t => !t.done).length;
  const highTasks  = tasks.filter(t => !t.done && t.priority === 'high').length;
  const activeJobs = PROJECTS.filter(p => p.status !== 'complete').length;

  return (
    <div style={{ background:C.bg, minHeight:'100vh', color:C.textPrimary, fontFamily:"'Inter',system-ui,sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
        body { background:${C.bg}; }
        input, textarea, button { font-family:inherit; }
        textarea { resize:vertical; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:${C.border}; border-radius:2px; }
        @keyframes spin { to { transform:rotate(360deg); } }
        .spin { animation:spin 1s linear infinite; display:inline-block; }
        .row-hover:hover { background:${C.surfaceHover} !important; }
        input:focus, textarea:focus { outline:none; border-color:${C.accent} !important; }
        .pill-btn:hover { opacity:0.85; }
      `}</style>

      {/* ── HEADER ── */}
      <header style={{ background:C.surface, borderBottom:`1px solid ${C.border}`, padding:'0 24px', height:54, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:28, height:28, borderRadius:6, background:C.accent, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:11, color:'#09182A', letterSpacing:'0.03em' }}>DP</div>
          <div>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:13 }}>Duncan Parnell</div>
            <div style={{ fontSize:10, color:C.textDim }}>Project Management Hub</div>
          </div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:17, fontWeight:500, color:C.accent, lineHeight:1.1 }}>{fmtTime(now)}</div>
          <div style={{ fontSize:11, color:C.textSecondary, marginTop:1 }}>{fmtDate(now)}</div>
        </div>
      </header>

      <div style={{ maxWidth:1400, margin:'0 auto', padding:'20px 20px 32px' }}>

        {/* ── GREETING ── */}
        <div style={{ marginBottom:18 }}>
          <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:21, marginBottom:4 }}>
            {greeting()}, Andy
          </h1>
          <p style={{ fontSize:13, color:C.textSecondary }}>
            {highTasks > 0
              ? `${highTasks} high-priority task${highTasks > 1 ? 's' : ''} need your attention today.`
              : 'You\'re on top of your tasks today.'}
          </p>
        </div>

        {/* ── METRICS ── */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:20 }}>
          {[
            { label:'Active Jobs',     value: activeJobs, color: C.blue    },
            { label:'Open Tasks',      value: openTasks,  color: C.accent  },
            { label:'Unread Emails',   value: unread,     color: unread > 0 ? C.danger : C.success },
            { label:'Punch Lists',     value: 1,          color: C.warning },
          ].map((m, i) => (
            <div key={i} style={{ background:C.surface, border:`1px solid ${C.border}`, borderTop:`3px solid ${m.color}`, borderRadius:10, padding:'14px 16px' }}>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:30, fontWeight:500, color:m.color, lineHeight:1 }}>{m.value}</div>
              <div style={{ fontSize:11, color:C.textSecondary, marginTop:5 }}>{m.label}</div>
            </div>
          ))}
        </div>

        {/* ── 2-COL: EMAIL + TASKS ── */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>

          {/* EMAIL */}
          <div>
            <SectionLabel text="Email Digest" badge={unread > 0 ? `${unread} unread` : 'All read'} />

            {/* Email list */}
            <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, overflow:'hidden', marginBottom: selected ? 12 : 0 }}>
              {emails.map((email, i) => (
                <div key={email.id} className="row-hover" onClick={() => openEmail(email)}
                  style={{ padding:'11px 14px', cursor:'pointer', display:'flex', alignItems:'center', gap:10, borderBottom: i < emails.length - 1 ? `1px solid ${C.borderFaint}` : 'none', background: selected?.id === email.id ? C.surfaceHover : 'transparent' }}>
                  <div style={{ width:30, height:30, borderRadius:7, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700, fontFamily:"'Space Grotesk',sans-serif", background: email.priority === 'high' ? `${C.danger}28` : `${C.border}90`, color: email.priority === 'high' ? C.danger : C.textSecondary }}>
                    {email.initials}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', gap:8 }}>
                      <span style={{ fontSize:12, fontWeight:email.read?400:600, color:email.read?C.textSecondary:C.textPrimary, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {email.from}
                      </span>
                      <span style={{ fontSize:10, color:C.textDim, flexShrink:0 }}>{email.time}</span>
                    </div>
                    <div style={{ fontSize:11, color:email.read?C.textDim:C.textPrimary, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', marginTop:1 }}>
                      {email.subject}
                    </div>
                  </div>
                  {!email.read && <div style={{ width:6, height:6, borderRadius:'50%', background:C.blue, flexShrink:0 }} />}
                </div>
              ))}
            </div>

            {/* Email detail panel */}
            {selected && (
              <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:14 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
                  <div style={{ flex:1, minWidth:0, paddingRight:12 }}>
                    <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:13, marginBottom:3, lineHeight:1.3 }}>{selected.subject}</div>
                    <div style={{ fontSize:11, color:C.textSecondary }}>From: {selected.from} · {selected.time}</div>
                  </div>
                  <button onClick={() => { setSelected(null); setAiResult(null); }} style={{ background:'none', border:'none', cursor:'pointer', color:C.textDim, display:'flex', flexShrink:0 }}>
                    <X size={15} />
                  </button>
                </div>
                <p style={{ fontSize:13, color:C.textSecondary, lineHeight:1.65, marginBottom:12 }}>{selected.body}</p>

                {!aiResult && !aiLoading && (
                  <button onClick={analyzeEmail} className="pill-btn" style={{ display:'flex', alignItems:'center', gap:6, background:`${C.accent}18`, border:`1px solid ${C.accent}45`, color:C.accent, borderRadius:6, padding:'6px 12px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:"'Space Grotesk',sans-serif" }}>
                    <Zap size={12} /> Analyze with AI
                  </button>
                )}

                {aiLoading && (
                  <div style={{ display:'flex', alignItems:'center', gap:8, color:C.textSecondary, fontSize:12 }}>
                    <span className="spin"><Loader size={13} /></span> Analyzing…
                  </div>
                )}

                {aiResult && !aiResult.error && (
                  <div style={{ borderTop:`1px solid ${C.borderFaint}`, paddingTop:12 }}>
                    <div style={{ fontSize:9, fontWeight:700, letterSpacing:'0.1em', marginBottom:8, fontFamily:"'Space Grotesk',sans-serif" }}>
                      <span style={{ color:C.accent }}>AI ANALYSIS</span>
                      <span style={{ color:C.textDim }}> · URGENCY: </span>
                      <span style={{ color: aiResult.urgency === 'high' ? C.danger : aiResult.urgency === 'medium' ? C.warning : C.success }}>
                        {(aiResult.urgency || '').toUpperCase()}
                      </span>
                    </div>
                    <p style={{ fontSize:13, color:C.textPrimary, lineHeight:1.65, marginBottom:10 }}>{aiResult.summary}</p>
                    {aiResult.action_items?.length > 0 && (
                      <div style={{ marginBottom:10 }}>
                        <div style={{ fontSize:9, color:C.textDim, fontWeight:700, letterSpacing:'0.08em', marginBottom:6 }}>ACTION ITEMS</div>
                        {aiResult.action_items.map((a, i) => (
                          <div key={i} style={{ display:'flex', gap:6, fontSize:12, color:C.textPrimary, marginBottom:4, alignItems:'flex-start' }}>
                            <span style={{ color:C.accent, flexShrink:0, marginTop:1 }}>→</span>{a}
                          </div>
                        ))}
                      </div>
                    )}
                    {aiResult.suggested_reply && (
                      <div style={{ background:C.bg, borderRadius:6, padding:10 }}>
                        <div style={{ fontSize:9, color:C.blue, fontWeight:700, letterSpacing:'0.08em', marginBottom:4 }}>DRAFT REPLY</div>
                        <div style={{ fontSize:12, color:C.textSecondary, lineHeight:1.65 }}>{aiResult.suggested_reply}</div>
                      </div>
                    )}
                  </div>
                )}
                {aiResult?.error && <div style={{ fontSize:12, color:C.danger }}>Analysis failed — try again.</div>}
              </div>
            )}
          </div>

          {/* TASKS */}
          <div>
            <SectionLabel text="Tasks" badge={`${openTasks} open`} />

            {/* Add task */}
            <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:12, marginBottom:12 }}>
              <div style={{ display:'flex', gap:8, marginBottom:8 }}>
                <input
                  value={newTask}
                  onChange={e => setNewTask(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addTask()}
                  placeholder="New task…"
                  style={{ flex:1, background:C.bg, border:`1px solid ${C.border}`, borderRadius:6, padding:'8px 10px', fontSize:13, color:C.textPrimary, transition:'border-color 0.15s' }}
                />
                <button onClick={addTask} style={{ background:C.accent, border:'none', borderRadius:6, width:34, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                  <Plus size={15} color="#09182A" strokeWidth={2.5} />
                </button>
              </div>
              <div style={{ display:'flex', gap:6 }}>
                {Object.entries(PRIORITY).map(([key, val]) => (
                  <button key={key} onClick={() => setNewPriority(key)} style={{ padding:'3px 9px', borderRadius:4, fontSize:9, fontWeight:700, background: newPriority === key ? `${val.color}28` : 'transparent', border:`1px solid ${newPriority === key ? val.color : C.borderFaint}`, color: newPriority === key ? val.color : C.textDim, cursor:'pointer', fontFamily:"'Space Grotesk',sans-serif", textTransform:'uppercase', letterSpacing:'0.07em' }}>
                    {key}
                  </button>
                ))}
              </div>
            </div>

            {/* Task list */}
            <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, overflow:'hidden' }}>
              {tasks.filter(t => !t.done).length === 0 && tasks.filter(t => t.done).length === 0 && (
                <div style={{ padding:24, textAlign:'center', fontSize:13, color:C.textDim }}>No tasks — add one above.</div>
              )}
              {tasks.filter(t => !t.done).map(t => <TaskRow key={t.id} task={t} onToggle={toggleTask} onDelete={deleteTask} />)}
              {tasks.filter(t => t.done).length > 0 && (
                <>
                  <div style={{ padding:'5px 14px', background:C.bg, fontSize:9, color:C.textDim, fontWeight:700, letterSpacing:'0.08em', borderTop:`1px solid ${C.borderFaint}`, borderBottom:`1px solid ${C.borderFaint}` }}>
                    DONE ({tasks.filter(t => t.done).length})
                  </div>
                  {tasks.filter(t => t.done).map(t => <TaskRow key={t.id} task={t} onToggle={toggleTask} onDelete={deleteTask} />)}
                </>
              )}
            </div>
          </div>
        </div>

        {/* ── PROJECTS ── */}
        <div style={{ marginBottom:16 }}>
          <SectionLabel text="Active Jobs" badge={`${PROJECTS.length} total`} />
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12 }}>
            {PROJECTS.map(p => {
              const sc = STATUS[p.status];
              return (
                <div key={p.id} style={{ background:C.surface, border:`1px solid ${C.border}`, borderLeft:`3px solid ${sc.color}`, borderRadius:10, padding:14 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8, gap:8 }}>
                    <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:13, lineHeight:1.3 }}>{p.name}</span>
                    <span style={{ fontSize:8, fontWeight:700, padding:'2px 5px', borderRadius:3, background:`${sc.color}22`, color:sc.color, fontFamily:"'Space Grotesk',sans-serif", letterSpacing:'0.05em', flexShrink:0, whiteSpace:'nowrap' }}>
                      {sc.label.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:4, fontSize:11, color:C.textDim, marginBottom:10 }}>
                    <MapPin size={9} /> {p.location}
                  </div>
                  <div style={{ background:C.bg, borderRadius:2, height:3, marginBottom:6, overflow:'hidden' }}>
                    <div style={{ width:`${p.pct}%`, height:'100%', background:sc.color, borderRadius:2 }} />
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:C.textSecondary }}>
                    <span>{p.phase}</span>
                    <span style={{ fontFamily:"'JetBrains Mono',monospace", color:sc.color, fontWeight:500 }}>{p.pct}%</span>
                  </div>
                  <div style={{ marginTop:8, display:'flex', justifyContent:'space-between', fontSize:10, color:C.textDim }}>
                    <span>{p.items} items</span>
                    <span>Due {p.due}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── QUICK NOTES ── */}
        <div>
          <SectionLabel text="Quick Notes" />
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Capture anything — site notes, follow-ups, ideas…"
            style={{ width:'100%', height:90, background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:'12px 14px', fontSize:13, color:C.textPrimary, lineHeight:1.65, fontFamily:"'Inter',system-ui,sans-serif", transition:'border-color 0.15s' }}
          />
        </div>

      </div>
    </div>
  );
}
