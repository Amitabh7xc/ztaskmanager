import { useEffect, useState } from "react";

const key = "kanban-board";
const defaults = {
  columns: [
    { id: "col-1", title: "To Do", cardIds: [] },
    { id: "col-2", title: "In Progress", cardIds: [] },
    { id: "col-3", title: "Done", cardIds: [] }
  ],
  cards: {}
};
const uid = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function useLocalBoard() {
  const [board, setBoard] = useState(defaults);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setBoard(JSON.parse(raw));
      else localStorage.setItem(key, JSON.stringify(defaults));
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(board));
    } catch {}
  }, [board]);

  const addColumn = (title) => {
    if (!title) return;
    const col = { id: `col-${uid()}`, title: title.trim(), cardIds: [] };
    setBoard((b) => ({ ...b, columns: [...b.columns, col] }));
  };
  const renameColumn = (id, title) => {
    setBoard((b) => ({ ...b, columns: b.columns.map((c) => (c.id === id ? { ...c, title: title.trim() } : c)) }));
  };
  const deleteColumn = (id) => {
    setBoard((b) => {
      const col = b.columns.find((c) => c.id === id);
      if (!col) return b;
      const nextCards = { ...b.cards };
      col.cardIds.forEach((cid) => delete nextCards[cid]);
      return { cards: nextCards, columns: b.columns.filter((c) => c.id !== id) };
    });
  };
  const addCard = (colId, title, patch = {}) => {
    if (!title) return;
    const id = `card-${uid()}`;
    const card = { id, title: title.trim(), description: "", labels: [], due: "", start: "", checklist: [], status: "", ...patch };
    setBoard((b) => ({
      cards: { ...b.cards, [id]: card },
      columns: b.columns.map((c) => (c.id === colId ? { ...c, cardIds: [...c.cardIds, id] } : c))
    }));
  };
  const deleteCard = (colId, cardId) => {
    setBoard((b) => {
      const nextCards = { ...b.cards };
      delete nextCards[cardId];
      return { cards: nextCards, columns: b.columns.map((c) => (c.id === colId ? { ...c, cardIds: c.cardIds.filter((id) => id !== cardId) } : c)) };
    });
  };
  const updateCard = (cardId, patch) => {
    setBoard((b) => ({ ...b, cards: { ...b.cards, [cardId]: { ...b.cards[cardId], ...patch } } }));
  };
  const setBoardDirect = (next) => setBoard(next);

  return { board, setBoard: setBoardDirect, addColumn, renameColumn, deleteColumn, addCard, deleteCard, updateCard };
}