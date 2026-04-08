import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PageTransition from "../components/PageTransition";
import API from "../services/api";

const NOTE_COLORS = [
  { bg: "#dbeafe", accent: "#3b82f6", dark: "#1e40af" },
  { bg: "#ede9fe", accent: "#8b5cf6", dark: "#5b21b6" },
  { bg: "#d1fae5", accent: "#10b981", dark: "#065f46" },
  { bg: "#fef3c7", accent: "#f59e0b", dark: "#92400e" },
  { bg: "#fee2e2", accent: "#ef4444", dark: "#991b1b" },
  { bg: "#e0f2fe", accent: "#06b6d4", dark: "#0e7490" },
];

const DEMO_NOTES = [
  { id: 1, title: "Q2 Strategy", content: "Focus on enterprise sales pipeline. Key accounts: Acme Corp, TechVentures, GlobalFinance.", colorIdx: 0, createdAt: new Date().toISOString() },
  { id: 2, title: "Product Roadmap", content: "Phase 1: Auth & onboarding. Phase 2: Analytics dashboard. Phase 3: API marketplace.", colorIdx: 1, createdAt: new Date().toISOString() },
  { id: 3, title: "Meeting Notes", content: "Investor call went well. They want monthly updates. Prepare deck by next Friday.", colorIdx: 3, createdAt: new Date().toISOString() },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};
const itemVariants = {
  hidden:  { opacity: 0, scale: 0.94, y: 16 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

function Notes() {
  const [notes, setNotes] = useState(DEMO_NOTES);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [colorIdx, setColorIdx] = useState(0);

  const fetchNotes = async () => {
    try {
      const username = localStorage.getItem("userName");
      const res = await API.get(`/notes/${username}`);
      if (res.data?.length) setNotes(res.data);
    } catch { /* keep demo */ }
  };

  useEffect(() => { fetchNotes(); }, []);

  const openCreate = () => {
    setEditNote(null);
    setNewTitle(""); setNewContent(""); setColorIdx(Math.floor(Math.random() * NOTE_COLORS.length));
    setFormOpen(true);
  };

  const openEdit = (note) => {
    setEditNote(note);
    setNewTitle(note.title); setNewContent(note.content); setColorIdx(note.colorIdx ?? 0);
    setFormOpen(true);
  };

  const saveNote = async () => {
    if (!newTitle.trim() && !newContent.trim()) return;
    if (editNote) {
      setNotes(prev => prev.map(n => n.id === editNote.id
        ? { ...n, title: newTitle, content: newContent, colorIdx }
        : n));
    } else {
      const note = { id: Date.now(), title: newTitle, content: newContent, colorIdx, createdAt: new Date().toISOString() };
      try {
        const username = localStorage.getItem("userName");
        await API.post("/notes", { ...note, username });
      } catch { /* optimistic */ }
      setNotes(prev => [note, ...prev]);
    }
    setFormOpen(false);
    setNewTitle(""); setNewContent("");
  };

  const deleteNote = (id) => setNotes(prev => prev.filter(n => n.id !== id));

  const filtered = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.content.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (iso) => {
    try { return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }); }
    catch { return ""; }
  };

  return (
    <PageTransition>
      {/* Topbar */}
      <motion.div className="topbar"
        initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
        <div className="topbar-left">
          <h1 className="topbar-title">Notes</h1>
          <p className="topbar-subtitle">📝 {notes.length} note{notes.length !== 1 ? "s" : ""} saved</p>
        </div>
        <div className="topbar-right">
          <div className="search-wrap">
            <svg className="search-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input type="text" placeholder="Search notes…" className="search-input"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <motion.button className="qa-btn qa-btn--primary" onClick={openCreate}
            whileHover={{ scale: 1.04, boxShadow: "0 10px 24px rgba(59,130,246,0.35)" }}
            whileTap={{ scale: 0.96 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            New Note
          </motion.button>
        </div>
      </motion.div>

      {/* Notes masonry grid */}
      <motion.div className="notes-grid"
        variants={containerVariants} initial="hidden" animate="visible">
        <AnimatePresence>
          {filtered.length > 0 ? filtered.map(note => {
            const c = NOTE_COLORS[note.colorIdx ?? 0] || NOTE_COLORS[0];
            return (
              <motion.div key={note.id} className="note-card"
                style={{ background: c.bg, borderColor: c.accent + "33" }}
                variants={itemVariants}
                exit={{ opacity: 0, scale: 0.88, transition: { duration: 0.22 } }}
                whileHover={{ y: -6, boxShadow: `0 16px 32px ${c.accent}28` }}
                onClick={() => openEdit(note)}>
                <div className="note-accent-bar" style={{ background: c.accent }} />
                {note.title && (
                  <h3 className="note-title" style={{ color: c.dark }}>{note.title}</h3>
                )}
                <p className="note-content">{note.content}</p>
                <div className="note-footer">
                  <span className="note-date" style={{ color: c.accent }}>{formatDate(note.createdAt)}</span>
                  <motion.button className="note-delete"
                    onClick={e => { e.stopPropagation(); deleteNote(note.id); }}
                    whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
                    style={{ color: c.accent }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                      <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
                    </svg>
                  </motion.button>
                </div>
              </motion.div>
            );
          }) : (
            <motion.div className="empty-state" variants={itemVariants} style={{ gridColumn: "1 / -1" }}>
              <div className="empty-icon">📓</div>
              <p className="empty-title">No notes found</p>
              <p className="empty-sub">Capture your thoughts and ideas</p>
              <motion.button className="qa-btn qa-btn--primary" onClick={openCreate}
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} style={{ marginTop: 16 }}>
                Create Note
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {formOpen && (
          <motion.div className="modal-backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setFormOpen(false)}>
            <motion.div className="modal-card"
              style={{ maxWidth: 520 }}
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">{editNote ? "Edit Note" : "New Note"}</h2>
                <motion.button className="modal-close" onClick={() => setFormOpen(false)}
                  whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }}>✕</motion.button>
              </div>
              <div className="modal-body">
                <label className="form-label">Title (optional)</label>
                <input type="text" placeholder="Note title…" className="form-input"
                  value={newTitle} onChange={e => setNewTitle(e.target.value)} autoFocus />
                <label className="form-label" style={{ marginTop: 12 }}>Content</label>
                <textarea placeholder="Write your note here…" className="form-input form-textarea"
                  value={newContent} onChange={e => setNewContent(e.target.value)} rows={5} />
                <label className="form-label" style={{ marginTop: 12 }}>Color</label>
                <div className="color-picker">
                  {NOTE_COLORS.map((c, i) => (
                    <motion.button key={i}
                      className={"color-swatch" + (colorIdx === i ? " color-swatch--active" : "")}
                      style={{ background: c.bg, borderColor: c.accent }}
                      onClick={() => setColorIdx(i)}
                      whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }} />
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <motion.button className="modal-cancel" onClick={() => setFormOpen(false)}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>Cancel</motion.button>
                <motion.button className="modal-submit" onClick={saveNote}
                  whileHover={{ scale: 1.03, boxShadow: "0 10px 24px rgba(59,130,246,0.35)" }}
                  whileTap={{ scale: 0.97 }}>
                  {editNote ? "Save Changes" : "Create Note"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}

export default Notes;