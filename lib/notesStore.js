const STORAGE_KEY = "notes-v1";
export const RINGS = ["earth", "water", "fire", "wind", "void"];

function uid() { return `${Date.now()}-${Math.random().toString(16).slice(2)}`; }

export function loadNotes() {
  try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : []; } catch { return []; }
}
export function saveNotes(notes) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(notes)); } catch {} }

export function createNote(ring) {
  const r = RINGS.includes(ring) ? ring : "earth";
  return { id: uid(), title: "Untitled", content: "", ring: r, createdAt: Date.now(), updatedAt: Date.now() };
}
export function updateNoteInList(notes, id, patch) {
  const now = Date.now();
  return notes.map(n => (n.id === id ? { ...n, ...patch, updatedAt: now } : n));
}
export function deleteNoteFromList(notes, id) { return notes.filter(n => n.id !== id); }
export function getById(notes, id) { return notes.find(n => n.id === id) || null; }
export function searchNotes(notes, q, ring) {
  const query = (q || "").toLowerCase();
  return notes
    .filter(n => (!ring || n.ring === ring) && (!query || (n.title || "").toLowerCase().includes(query) || (n.content || "").toLowerCase().includes(query)))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}
function isTagChar(ch) {
  if (!ch) return false;
  const c = ch.charCodeAt(0);
  return (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || ch === "_" || ch === "-";
}
function isBoundary(ch) { if (!ch) return true; return " \n\r\t.,;:!?()[]{}\"'<>".includes(ch); }
export function extractTags(content) {
  const s = String(content || "");
  const tags = new Set();
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "#") {
      const prev = i === 0 ? " " : s[i - 1];
      const next = s[i + 1];
      if (isBoundary(prev) && isTagChar(next)) {
        let j = i + 1;
        while (j < s.length && isTagChar(s[j])) j++;
        tags.add(s.slice(i + 1, j));
        i = j - 1;
      }
    }
  }
  return Array.from(tags);
}
export function extractWikiLinks(content) {
  const s = String(content || "");
  const links = new Set();
  let i = 0;
  while (true) {
    const start = s.indexOf("[[", i);
    if (start === -1) break;
    const end = s.indexOf("]]", start + 2);
    if (end === -1) break;
    const name = s.slice(start + 2, end).trim();
    if (name) links.add(name);
    i = end + 2;
  }
  return Array.from(links);
}
export function backlinksForTitle(notes, title) {
  if (!title) return [];
  const out = [];
  for (const n of notes) {
    if (!n.title || n.title === title) continue;
    const links = extractWikiLinks(n.content);
    if (links.includes(title)) out.push({ id: n.id, title: n.title });
  }
  return out;
}