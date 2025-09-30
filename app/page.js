"use client";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { useMemo, useState } from "react";
import CardModal from "../Components/CardModal";
import { useLocalBoard } from "../lib/useLocalBoard";

export default function Page() {
  const { board, setBoard, addColumn, renameColumn, deleteColumn, addCard, deleteCard, updateCard } = useLocalBoard();
  const [filter, setFilter] = useState("");
  const [modalCard, setModalCard] = useState(null);

  const filteredCardIds = useMemo(() => {
    if (!filter.trim()) return null;
    const q = filter.toLowerCase();
    return new Set(
      Object.values(board.cards)
        .filter((c) => (c.title || "").toLowerCase().includes(q) || (c.description || "").toLowerCase().includes(q) || (c.labels || []).some((l) => (l || "").toLowerCase().includes(q)))
        .map((c) => c.id)
    );
  }, [filter, board.cards]);

  const onDragEnd = (result) => {
    const { source, destination, type } = result;
    if (!destination) return;
    if (type === "COLUMN") {
      const cols = Array.from(board.columns);
      const [moved] = cols.splice(source.index, 1);
      cols.splice(destination.index, 0, moved);
      setBoard({ ...board, columns: cols });
      return;
    }
    const startCol = board.columns.find((c) => c.id === source.droppableId);
    const endCol = board.columns.find((c) => c.id === destination.droppableId);
    if (!startCol || !endCol) return;
    if (startCol.id === endCol.id) {
      const newIds = Array.from(startCol.cardIds);
      const [moved] = newIds.splice(source.index, 1);
      newIds.splice(destination.index, 0, moved);
      const newCol = { ...startCol, cardIds: newIds };
      setBoard({ ...board, columns: board.columns.map((c) => (c.id === newCol.id ? newCol : c)) });
    } else {
      const startIds = Array.from(startCol.cardIds);
      const [moved] = startIds.splice(source.index, 1);
      const endIds = Array.from(endCol.cardIds);
      endIds.splice(destination.index, 0, moved);
      const newStart = { ...startCol, cardIds: startIds };
      const newEnd = { ...endCol, cardIds: endIds };
      setBoard({ ...board, columns: board.columns.map((c) => (c.id === newStart.id ? newStart : c.id === newEnd.id ? newEnd : c)) });
    }
  };

  const openCard = (cardId) => setModalCard(board.cards[cardId]);

  return (
    <main className="shell" role="main" aria-label="Board">
      <section className="board-wrap">
        <div className="board-toolbar">
          <div className="header-controls" style={{ padding: 0 }}>
            <input className="search" type="search" placeholder="Search" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Search cards" />
          </div>
          <button className="btn primary" onClick={() => { const t = prompt("Column title"); if (t) addColumn(t); }} aria-label="Add column">Add Column</button>
        </div>

        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="board" direction="horizontal" type="COLUMN">
            {(provided) => (
              <div className="columns" ref={provided.innerRef} {...provided.droppableProps} aria-label="Columns">
                {board.columns.map((col, index) => (
                  <Draggable draggableId={col.id} index={index} key={col.id}>
                    {(p) => (
                      <div className="column" ref={p.innerRef} {...p.draggableProps}>
                        <div className="column-head" {...p.dragHandleProps}>
                          <h2 className="column-title">{col.title}</h2>
                          <div className="column-actions">
                            <button className="btn ghost small" onClick={() => { const t = prompt("Rename column", col.title); if (t) renameColumn(col.id, t); }} aria-label={`Rename column ${col.title}`}>Rename</button>
                            <button className="btn danger small" onClick={() => deleteColumn(col.id)} aria-label={`Delete column ${col.title}`}>Delete</button>
                          </div>
                        </div>

                        <Droppable droppableId={col.id} type="CARD">
                          {(dropProvided) => (
                            <ul className="cards" ref={dropProvided.innerRef} {...dropProvided.droppableProps} role="list" aria-label={`${col.title} cards`}>
                              {col.cardIds
                                .filter((id) => !filteredCardIds || filteredCardIds.has(id))
                                .map((cardId, i) => {
                                  const card = board.cards[cardId];
                                  if (!card) return null;
                                  return (
                                    <Draggable draggableId={card.id} index={i} key={card.id}>
                                      {(dp) => (
                                        <li className="card" ref={dp.innerRef} {...dp.draggableProps} {...dp.dragHandleProps} role="listitem">
                                          <button className="card-btn" onClick={() => openCard(card.id)} aria-label={`Open card ${card.title}`}>
                                            <div className="card-title">{card.title}</div>
                                            <div className="card-meta">
                                              {!!(card.labels || []).length && (
                                                <div className="labels">
                                                  {(card.labels || []).map((l, idx) => <span className="label" key={idx}>{l}</span>)}
                                                </div>
                                              )}
                                              {card.due && <span className="due">{card.due}</span>}
                                            </div>
                                          </button>
                                          <div className="card-actions">
                                            <button className="btn ghost small" onClick={() => openCard(card.id)} aria-label={`Edit ${card.title}`}>Edit</button>
                                            <button className="btn danger small" onClick={() => { const colId = col.id; deleteCard(colId, card.id); }} aria-label={`Delete ${card.title}`}>Delete</button>
                                          </div>
                                        </li>
                                      )}
                                    </Draggable>
                                  );
                                })}
                              {dropProvided.placeholder}
                            </ul>
                          )}
                        </Droppable>

                        <div className="add-card">
                          <button className="btn ghost" onClick={() => { const t = prompt("Card title"); if (t) addCard(col.id, t); }} aria-label={`Add card to ${col.title}`}>Add Card</button>
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </section>

      {modalCard && (
        <CardModal
          card={modalCard}
          onClose={() => setModalCard(null)}
          onSave={(patch) => { if (!modalCard) return; updateCard(modalCard.id, patch); }}
          onMarkDone={() => { if (!modalCard) return; const next = modalCard.status === "done" ? "" : "done"; updateCard(modalCard.id, { status: next }); }}
        />
      )}
    </main>
  );
}