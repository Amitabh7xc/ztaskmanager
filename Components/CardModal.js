"use client";
import { useEffect, useRef, useState } from "react";

export default function CardModal({ card, onClose, onSave, onMarkDone }) {
  const ref = useRef(null);
  const [title, setTitle] = useState(card.title || "");
  const [description, setDescription] = useState(card.description || "");
  const [labels, setLabels] = useState(card.labels || []);
  const [due, setDue] = useState(card.due || "");
  const [start, setStart] = useState(card.start || "");
  const [checklist, setChecklist] = useState(card.checklist || []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    const el = ref.current;
    const focusables = el.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
    const first = focusables[0];
    first?.focus();
  }, []);

  const addLabel = () => {
    const l = prompt("New label");
    if (!l) return;
    setLabels([...labels, l.trim()]);
  };

  const removeLabel = (i) => setLabels(labels.filter((_, idx) => idx !== i));

  const addChecklistItem = () => {
    const t = prompt("Checklist item");
    if (!t) return;
    setChecklist([...checklist, { id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, text: t.trim(), done: false }]);
  };

  const toggleChecklist = (id) => setChecklist(checklist.map((c) => (c.id === id ? { ...c, done: !c.done } : c)));

  const removeChecklistItem = (id) => setChecklist(checklist.filter((c) => c.id !== id));

  const save = () => { onSave({ title, description, labels, due, start, checklist }); onClose(); };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="card-title" aria-describedby="card-desc">
      <div className="modal" ref={ref}>
        <div className="modal-head">
          <input id="card-title" className="modal-title" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Card title" />
          <div className="modal-actions">
            <button className="btn ghost" onClick={onMarkDone} aria-label={card.status === "done" ? "Mark incomplete" : "Mark done"}>{card.status === "done" ? "Mark Incomplete" : "Mark Done"}</button>
            <button className="btn primary" onClick={save} aria-label="Save card">Save</button>
            <button className="btn ghost" onClick={onClose} aria-label="Close">Close</button>
          </div>
        </div>
        <div className="modal-section">
          <label className="label" htmlFor="card-desc">Description</label>
          <textarea id="card-desc" className="textarea" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="modal-section">
          <div className="modal-row">
            <div className="modal-col">
              <span className="label">Labels</span>
              <div className="labels">
                {labels.map((l, i) => (
                  <span key={i} className="label chip">
                    {l}
                    <button className="btn ghost small" onClick={() => removeLabel(i)} aria-label={`Remove label ${l}`}>×</button>
                  </span>
                ))}
              </div>
              <button className="btn ghost small" onClick={addLabel} aria-label="Add label">Add Label</button>
            </div>
            <div className="modal-col">
              <label className="label" htmlFor="card-start">Start</label>
              <input id="card-start" className="input" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
              <label className="label" htmlFor="card-due">Due</label>
              <input id="card-due" className="input" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="modal-section">
          <div className="modal-row">
            <div className="modal-col">
              <span className="label">Checklist</span>
              <ul className="checklist" role="list">
                {checklist.map((item) => (
                  <li key={item.id} className="check-item">
                    <input id={`chk-${item.id}`} type="checkbox" checked={item.done} onChange={() => toggleChecklist(item.id)} aria-label={item.done ? `Mark "${item.text}" incomplete` : `Mark "${item.text}" complete`} />
                    <label htmlFor={`chk-${item.id}`} className={`check-text ${item.done ? "done" : ""}`}>{item.text}</label>
                    <button className="btn danger small" onClick={() => removeChecklistItem(item.id)} aria-label={`Delete "${item.text}"`}>Delete</button>
                  </li>
                ))}
              </ul>
              <button className="btn ghost small" onClick={addChecklistItem} aria-label="Add checklist item">Add Item</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}