"use client";
import { useMemo, useState } from "react";
import CardModal from "../../Components/CardModal";
import { useLocalBoard } from "../../lib/useLocalBoard";

function fmtDate(d) { return d.toISOString().slice(0,10); }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate()+n); return x; }
function startOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function startOfWeek(d) { const x = new Date(d); const day = x.getDay(); x.setDate(x.getDate() - day); x.setHours(0,0,0,0); return x; }

export default function CalendarPage() {
  const { board, addCard, updateCard } = useLocalBoard();
  const [viewDate, setViewDate] = useState(() => new Date());
  const [modalCard, setModalCard] = useState(null);

  const month = viewDate.getMonth();
  const year = viewDate.getFullYear();
  const first = startOfMonth(viewDate);
  const gridStart = startOfWeek(first);
  const days = useMemo(() => Array.from({ length: 42 }, (_, i) => addDays(gridStart, i)), [gridStart]);
  const todayStr = fmtDate(new Date());

  const cardsByDue = useMemo(() => {
    const map = new Map();
    Object.values(board.cards).forEach((c) => {
      if (!c.due) return;
      const k = c.due;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(c);
    });
    return map;
  }, [board.cards]);

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));
  const thisMonth = () => setViewDate(new Date());

  return (
    <main className="shell" role="main" aria-label="Calendar">
      <section className="calendar-wrap">
        <div className="calendar-head">
          <div className="calendar-title" aria-live="polite">{viewDate.toLocaleString(undefined, { month: "long", year: "numeric" })}</div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn ghost" onClick={prevMonth} aria-label="Previous month">Prev</button>
            <button className="btn ghost" onClick={thisMonth} aria-label="Current month">Today</button>
            <button className="btn ghost" onClick={nextMonth} aria-label="Next month">Next</button>
          </div>
        </div>

        <div className="calendar-grid" role="grid" aria-label="Month view">
          {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => (
            <div key={d} className="calendar-day calendar-weekdays" role="columnheader" aria-label={d} style={{ minHeight: 0, border: "none", padding: 4, color: "var(--subtle)" }}>{d}</div>
          ))}
          {days.map((d) => {
            const ds = fmtDate(d);
            const inMonth = d.getMonth() === month;
            const isToday = ds === todayStr;
            const list = cardsByDue.get(ds) || [];
            return (
              <div key={ds} className={`calendar-day ${inMonth ? "" : "muted"} ${isToday ? "today" : ""}`} role="gridcell" aria-label={ds}>
                <div className="calendar-day-header">
                  <span className="calendar-day-num">{d.getDate()}</span>
                  <button className="btn ghost small" onClick={() => { const t = prompt("Card title"); if (t) addCard(board.columns[0]?.id || "col-1", t, { due: ds }); }} aria-label={`Add card on ${ds}`}>Add</button>
                </div>
                <div className="day-cards">
                  {list.map((c) => (
                    <button key={c.id} className="day-chip" onClick={() => setModalCard(c)} aria-label={`Open card ${c.title}`}>
                      <span>{c.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {modalCard && (
        <CardModal
          card={modalCard}
          onClose={() => setModalCard(null)}
          onSave={(patch) => updateCard(modalCard.id, patch)}
          onMarkDone={() => updateCard(modalCard.id, { status: modalCard.status === "done" ? "" : "done" })}
        />
      )}
    </main>
  );
}