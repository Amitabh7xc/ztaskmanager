"use client";
import { useEffect, useMemo, useState } from "react";
import {
  loadNotes,
  saveNotes,
  createNote,
  updateNoteInList,
  deleteNoteFromList,
  getById,
  searchNotes,
  extractTags,
  extractWikiLinks,
  backlinksForTitle,
  RINGS
} from "../../lib/notesStore";

const ringNames = { earth: "Earth", water: "Water", fire: "Fire", wind: "Wind", void: "Void" };

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [ring, setRing] = useState("");
  const [q, setQ] = useState("");
  const [activeId, setActiveId] = useState("");

  useEffect(() => { setNotes(loadNotes()); }, []);
  useEffect(() => { saveNotes(notes); }, [notes]);

  const results = useMemo(() => searchNotes(notes, q, ring), [notes, q, ring]);
  useEffect(() => {
    if (!activeId && results.length) setActiveId(results[0].id);
    if (activeId && !notes.find(n => n.id === activeId) && results.length) setActiveId(results[0].id);
    if (results.length === 0) setActiveId("");
  }, [results, activeId, notes]);

  const active = getById(notes, activeId);
  const activeTags = useMemo(() => (active ? extractTags(active.content) : []), [active]);
  const activeLinks = useMemo(() => (active ? extractWikiLinks(active.content) : []), [active]);
  const activeBacklinks = useMemo(() => (active ? backlinksForTitle(notes, active.title) : []), [notes, active]);

  function createInRing(r) {
    const n = createNote(r);
    setNotes(prev => [n, ...prev]);
    setActiveId(n.id);
  }
  function openLinked(title) {
    const found = notes.find(n => (n.title || "").toLowerCase() === String(title).toLowerCase());
    if (found) { setActiveId(found.id); return; }
    const n = createNote(ring || "earth");
    const patched = { ...n, title: title || "Untitled" };
    setNotes(prev => [patched, ...prev]);
    setActiveId(patched.id);
  }
  function updateActive(patch) {
    if (!active) return;
    setNotes(prev => updateNoteInList(prev, active.id, patch));
  }
  function removeActive() {
    if (!active) return;
    if (!confirm("Delete note?")) return;
    setNotes(prev => deleteNoteFromList(prev, active.id));
  }

  return (
    <main className="shell" role="main" aria-label="Notes">
      <section className="notes-wrap">
        <div className="notes-toolbar">
          <div className="notes-filter">
            <button className={`ring-btn ${ring === "" ? "active" : ""}`} onClick={() => setRing("")}>All</button>
            {RINGS.map(r => (
              <button key={r} className={`ring-btn ${ring === r ? "active" : ""}`} onClick={() => setRing(r)}>{ringNames[r]}</button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input className="search" type="search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="btn ghost" value="" onChange={(e) => createInRing(e.target.value || "earth")} aria-label="New note in ring">
              <option value="">New Note</option>
              {RINGS.map(r => <option key={r} value={r}>{ringNames[r]}</option>)}
            </select>
          </div>
        </div>

        <div className="notes-grid">
          <div className="notes-card">
            <div className="notes-sidebar" role="list" aria-label="Notes list">
              {results.map(n => (
                <button key={n.id} className={`note-item ${activeId===n.id ? "active":""}`} onClick={() => setActiveId(n.id)} role="listitem" aria-current={activeId===n.id ? "true":"false"}>
                  <div className="note-title">{n.title || "Untitled"}</div>
                  <div className="note-meta">
                    <span className={`badge ring-${n.ring}`}>{ringNames[n.ring]}</span>
                    <span>{new Date(n.updatedAt).toLocaleDateString()}</span>
                  </div>
                </button>
              ))}
              {results.length===0 && <div className="note-meta">No notes</div>}
            </div>
          </div>

          <div className="notes-card">
            {active ? (
              <div className="notes-editor">
                <input className="title-input" value={active.title} onChange={(e)=>updateActive({ title:e.target.value })} aria-label="Note title" />
                <textarea className="content-input" value={active.content} onChange={(e)=>updateActive({ content:e.target.value })} aria-label="Note content" placeholder="Write notes. Use #tags and [[Links]] to other notes." />
                <div className="notes-aside">
                  <div className="badges">
                    <span className={`badge ring-${active.ring}`}>{ringNames[active.ring]}</span>
                    {activeTags.map(t => <span key={t} className="badge">#{t}</span>)}
                  </div>
                  {activeLinks.length > 0 && (
                    <div>
                      <div className="note-meta" style={{ marginBottom: 6 }}>Links</div>
                      <div className="badges">
                        {activeLinks.map(l => (
                          <button key={l} className="btn ghost small" onClick={()=>openLinked(l)} aria-label={`Open ${l}`}>{l}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  {activeBacklinks.length > 0 && (
                    <div>
                      <div className="note-meta" style={{ marginBottom: 6 }}>Backlinks</div>
                      <div className="badges">
                        {activeBacklinks.map(b => (
                          <button key={b.id} className="btn ghost small" onClick={()=>setActiveId(b.id)} aria-label={`Open ${b.title}`}>{b.title}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                    <select className="btn ghost" value={active.ring} onChange={(e)=>updateActive({ ring:e.target.value })} aria-label="Change ring">
                      {RINGS.map(r => <option key={r} value={r}>{ringNames[r]}</option>)}
                    </select>
                    <button className="btn danger" onClick={removeActive} aria-label="Delete note">Delete</button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="note-meta">Select or create a note</div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}