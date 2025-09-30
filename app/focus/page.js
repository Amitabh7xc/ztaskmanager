"use client";
import { useEffect, useMemo, useRef, useState } from "react";

function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : initial; } catch { return initial; } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }, [key, val]);
  return [val, setVal];
}
function todayStr() { return new Date().toISOString().slice(0,10); }
function isYesterday(a, b) { const da=new Date(a), db=new Date(b); const d=new Date(db); d.setDate(db.getDate()-1); return da.toISOString().slice(0,10)===d.toISOString().slice(0,10); }

export default function FocusPage() {
  const total = 60;
  const phases = ["Inhale", "Hold", "Exhale", "Hold"];
  const phaseDurations = [4, 4, 4, 4];
  const cycle = useMemo(() => phaseDurations.reduce((a,b)=>a+b,0), []);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [phaseLeft, setPhaseLeft] = useState(phaseDurations[0]);
  const timerRef = useRef(null);
  const startTsRef = useRef(null);

  const [kaizen, setKaizen] = useLocalStorage("kaizen", { streak: 0, last: null, goals: [] });
  const [goalText, setGoalText] = useState("");

  useEffect(() => {
    if (!isRunning) return;
    startTsRef.current = Date.now() - elapsed * 1000;
    timerRef.current = setInterval(() => {
      const s = Math.min(total, (Date.now() - startTsRef.current) / 1000);
      const p = s % cycle;
      let t = p;
      let i = 0;
      while (t >= phaseDurations[i]) { t -= phaseDurations[i]; i = (i + 1) % phases.length; }
      setElapsed(s);
      setPhaseIndex(i);
      setPhaseLeft(Math.max(0, Math.ceil(phaseDurations[i] - t)));
      if (s >= total) { clearInterval(timerRef.current); setIsRunning(false); }
    }, 100);
    return () => clearInterval(timerRef.current);
  }, [isRunning, cycle, total, phaseDurations]);

  const progressDeg = Math.round((elapsed / total) * 360);

  function start() { if (elapsed >= total) setElapsed(0); setIsRunning(true); }
  function pause() { setIsRunning(false); }
  function reset() { setIsRunning(false); setElapsed(0); setPhaseIndex(0); setPhaseLeft(phaseDurations[0]); }
  function markTodayDone() {
    const t = todayStr();
    setKaizen(prev => {
      if (prev.last === t) return prev;
      const streak = prev.last && isYesterday(prev.last, t) ? prev.streak + 1 : 1;
      return { ...prev, last: t, streak };
    });
  }
  function resetStreak() { if (confirm("Reset streak?")) setKaizen(prev => ({ ...prev, streak: 0, last: null })); }
  function addGoal() {
    const text = goalText.trim();
    if (!text) return;
    setKaizen(prev => ({ ...prev, goals: [{ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, text, done: false }, ...prev.goals] }));
    setGoalText("");
  }
  function toggleGoal(id) { setKaizen(prev => ({ ...prev, goals: prev.goals.map(g => g.id === id ? { ...g, done: !g.done } : g) })); }
  function removeGoal(id) { setKaizen(prev => ({ ...prev, goals: prev.goals.filter(g => g.id !== id) })); }

  return (
    <main className="shell" role="main" aria-label="Focus">
      <section className="focus-wrap">
        <div className="focus-grid">
          <div className="focus-card">
            <h2 style={{ margin: 0, marginBottom: 10, fontWeight: 800 }}>One‑Minute Breathing</h2>
            <div className="breath-top">
              <div className="breath-circle" style={{ background: `conic-gradient(var(--primary) ${progressDeg}deg, rgba(255,255,255,0.12) 0)` }}>
                <div className="breath-inner">
                  <div className="breath-phase">{phases[phaseIndex]}</div>
                  <div className="breath-timer">{String(Math.ceil(total - elapsed)).padStart(2, "0")}s</div>
                </div>
              </div>
              <div className="breath-controls">
                {!isRunning && elapsed < total && <button className="btn primary" onClick={start} aria-label="Start">Start</button>}
                {isRunning && <button className="btn ghost" onClick={pause} aria-label="Pause">Pause</button>}
                <button className="btn ghost" onClick={reset} aria-label="Reset">Reset</button>
                {elapsed >= total && <button className="btn primary" onClick={markTodayDone} aria-label="Log today">Log Today</button>}
              </div>
              <div className="breath-metrics">
                <span>{Math.round((elapsed / total) * 100)}%</span>
                <span>Phase: {phaseLeft}s</span>
                <span>Cycle: 4‑4‑4‑4</span>
              </div>
            </div>
          </div>

          <div className="focus-card">
            <div className="kaizen-head">
              <h2 style={{ margin: 0, fontWeight: 800 }}>Kaizen Tracker</h2>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div className="streak">{kaizen.streak}‑day streak</div>
                <button className="btn ghost small" onClick={resetStreak} aria-label="Reset streak">Reset</button>
              </div>
            </div>
            <div className="kaizen-row">
              <input className="kaizen-input" type="text" placeholder="Today's micro‑improvement..." value={goalText} onChange={(e) => setGoalText(e.target.value)} />
              <button className="btn primary" onClick={addGoal} aria-label="Add micro goal">Add</button>
            </div>
            <ul className="goals" role="list" aria-label="Micro goals">
              {kaizen.goals.map(g => (
                <li key={g.id} className="goal-item" role="listitem">
                  <input type="checkbox" checked={g.done} onChange={() => toggleGoal(g.id)} aria-label={g.done ? `Unmark ${g.text}` : `Mark ${g.text} done`} />
                  <div className={`goal-text ${g.done ? "done" : ""}`}>{g.text}</div>
                  <button className="btn ghost small" onClick={() => removeGoal(g.id)} aria-label={`Remove ${g.text}`}>Remove</button>
                </li>
              ))}
            </ul>
            <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
              <button className="btn ghost" onClick={markTodayDone} aria-label="Mark today complete">Mark Today Done</button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}