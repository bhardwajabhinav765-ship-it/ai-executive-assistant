import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PageTransition from "../components/PageTransition";
import API from "../services/api";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};
const itemVariants = {
  hidden:  { opacity: 0, x: -16 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
};

// Demo reminders when API is unavailable
const DEMO_REMINDERS = [
  { id: 1, title: "Investor pitch deck review", time: "Today, 2:00 PM", done: false, priority: "High" },
  { id: 2, title: "Weekly team standup", time: "Tomorrow, 9:00 AM", done: false, priority: "Medium" },
  { id: 3, title: "Submit Q2 financial report", time: "Apr 12, 5:00 PM", done: false, priority: "High" },
  { id: 4, title: "Product design review", time: "Apr 14, 11:00 AM", done: true, priority: "Low" },
  { id: 5, title: "Client onboarding call", time: "Apr 15, 3:30 PM", done: false, priority: "Medium" },
];

function Reminders() {
  const [reminders, setReminders] = useState(DEMO_REMINDERS);
  const [formOpen, setFormOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTime, setNewTime] = useState("");
  const [newPriority, setNewPriority] = useState("Medium");
  const [filter, setFilter] = useState("All");

  const fetchReminders = async () => {
    try {
      const username = localStorage.getItem("userName");
      const res = await API.get(`/reminders/${username}`);
      if (res.data?.length) setReminders(res.data);
    } catch {
      // keep demo data
    }
  };

  useEffect(() => { fetchReminders(); }, []);

  const addReminder = async () => {
    if (!newTitle.trim()) return;
    const reminder = {
      id: Date.now(),
      title: newTitle,
      time: newTime || "No time set",
      priority: newPriority,
      done: false,
    };
    try {
      const username = localStorage.getItem("userName");
      await API.post("/reminders", { ...reminder, username });
    } catch {
      // continue optimistically
    }
    setReminders(prev => [reminder, ...prev]);
    setNewTitle(""); setNewTime(""); setNewPriority("Medium");
    setFormOpen(false);
  };

  const toggleDone = (id) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, done: !r.done } : r));
  };

  const deleteReminder = (id) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const filtered = reminders.filter(r =>
    filter === "All" ? true : filter === "Pending" ? !r.done : r.done
  );

  const pending = reminders.filter(r => !r.done).length;

  const priorityColor = { High: "#ef4444", Medium: "#f59e0b", Low: "#10b981" };

  return (
    <PageTransition>
      {/* Topbar */}
      <motion.div className="topbar"
        initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
        <div className="topbar-left">
          <h1 className="topbar-title">Reminders</h1>
          <p className="topbar-subtitle">
            🔔 You have <strong style={{ color: "#3b82f6" }}>{pending}</strong> pending reminder{pending !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="topbar-right">
          <motion.button className="qa-btn qa-btn--primary" onClick={() => setFormOpen(true)}
            whileHover={{ scale: 1.04, boxShadow: "0 10px 24px rgba(59,130,246,0.35)" }}
            whileTap={{ scale: 0.96 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            New Reminder
          </motion.button>
        </div>
      </motion.div>

      {/* Filter tabs */}
      <motion.div className="filter-bar"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.35 }}>
        <div className="filter-group">
          {["All", "Pending", "Done"].map(f => (
            <motion.button key={f}
              className={"filter-chip" + (filter === f ? " filter-chip--active" : "")}
              onClick={() => setFilter(f)}
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
              {f}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Reminders list */}
      <motion.div className="reminders-list"
        variants={containerVariants} initial="hidden" animate="visible">
        <AnimatePresence>
          {filtered.length > 0 ? filtered.map(r => (
            <motion.div key={r.id} className={"reminder-card" + (r.done ? " reminder-card--done" : "")}
              variants={itemVariants}
              exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0, transition: { duration: 0.25 } }}
              whileHover={{ x: 4 }}>

              {/* Priority accent */}
              <div className="reminder-accent" style={{ background: priorityColor[r.priority] || "#3b82f6" }} />

              {/* Checkbox */}
              <motion.button
                className={"reminder-check" + (r.done ? " reminder-check--done" : "")}
                onClick={() => toggleDone(r.id)}
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.9 }}>
                {r.done && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
              </motion.button>

              {/* Content */}
              <div className="reminder-content">
                <p className={"reminder-title" + (r.done ? " reminder-title--done" : "")}>{r.title}</p>
                <div className="reminder-meta">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                  <span>{r.time}</span>
                  <span className="reminder-priority-chip"
                    style={{ color: priorityColor[r.priority], background: priorityColor[r.priority] + "18" }}>
                    {r.priority}
                  </span>
                </div>
              </div>

              {/* Delete */}
              <motion.button className="reminder-delete"
                onClick={() => deleteReminder(r.id)}
                whileHover={{ scale: 1.1, color: "#ef4444" }}
                whileTap={{ scale: 0.9 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                  <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
                </svg>
              </motion.button>
            </motion.div>
          )) : (
            <motion.div className="empty-state" variants={itemVariants}>
              <div className="empty-icon">🔕</div>
              <p className="empty-title">No reminders here</p>
              <p className="empty-sub">Add a reminder to stay on top of things</p>
              <motion.button className="qa-btn qa-btn--primary" onClick={() => setFormOpen(true)}
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} style={{ marginTop: 16 }}>
                Add Reminder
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
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">New Reminder</h2>
                <motion.button className="modal-close" onClick={() => setFormOpen(false)}
                  whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }}>✕</motion.button>
              </div>
              <div className="modal-body">
                <label className="form-label">Title</label>
                <input type="text" placeholder="What do you need to remember?" className="form-input"
                  value={newTitle} onChange={e => setNewTitle(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addReminder()} autoFocus />
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Date & Time</label>
                    <input type="datetime-local" className="form-input" value={newTime} onChange={e => setNewTime(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select value={newPriority} onChange={e => setNewPriority(e.target.value)} className="form-select">
                      <option value="High">🔴 High</option>
                      <option value="Medium">🟡 Medium</option>
                      <option value="Low">🟢 Low</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <motion.button className="modal-cancel" onClick={() => setFormOpen(false)}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>Cancel</motion.button>
                <motion.button className="modal-submit" onClick={addReminder}
                  whileHover={{ scale: 1.03, boxShadow: "0 10px 24px rgba(59,130,246,0.35)" }}
                  whileTap={{ scale: 0.97 }}>
                  Set Reminder
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}

export default Reminders;