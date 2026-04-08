import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PageTransition from "../components/PageTransition";
import TaskCard from "../components/TaskCard";
import API from "../services/api";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

const FILTERS = ["All", "Pending", "Done"];
const PRIORITIES = ["All", "High", "Medium", "Low"];

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const username = localStorage.getItem("userName");
      const res = await API.get(`/tasks/${username}`);
      setTasks(res.data || []);
    } catch {
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const addTask = async () => {
    if (!newTask.trim()) return;
    try {
      const username = localStorage.getItem("userName");
      await API.post("/tasks", {
        title: newTask,
        priority: selectedPriority,
        status: "Pending",
        dueDate,
        username,
      });
      setNewTask(""); setDueDate(""); setSelectedPriority("Medium");
      setFormOpen(false);
      fetchTasks();
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchTasks(); }, []);

  const filtered = useMemo(() =>
    tasks
      .filter(t => filter === "All" || t.status === filter)
      .filter(t => priorityFilter === "All" || t.priority === priorityFilter)
      .filter(t => t.title.toLowerCase().includes(search.toLowerCase())),
    [tasks, filter, priorityFilter, search]);

  const counts = useMemo(() => ({
    all: tasks.length,
    pending: tasks.filter(t => t.status === "Pending").length,
    done: tasks.filter(t => t.status === "Done").length,
  }), [tasks]);

  return (
    <PageTransition>
      {/* Header */}
      <motion.div className="topbar"
        initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
        <div className="topbar-left">
          <h1 className="topbar-title">Tasks</h1>
          <p className="topbar-subtitle">📋 Manage and track all your tasks</p>
        </div>
        <div className="topbar-right">
          <div className="search-wrap">
            <svg className="search-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input type="text" placeholder="Search tasks…" className="search-input"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <motion.button className="qa-btn qa-btn--primary" onClick={() => setFormOpen(true)}
            whileHover={{ scale: 1.04, boxShadow: "0 10px 24px rgba(59,130,246,0.35)" }}
            whileTap={{ scale: 0.96 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            New Task
          </motion.button>
        </div>
      </motion.div>

      {/* Stats row */}
      <motion.div className="page-stats-row"
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}>
        {[
          { label: "Total", value: counts.all, color: "#3b82f6", bg: "rgba(59,130,246,0.1)" },
          { label: "In Progress", value: counts.pending, color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
          { label: "Completed", value: counts.done, color: "#10b981", bg: "rgba(16,185,129,0.1)" },
        ].map((s, i) => (
          <div key={i} className="page-stat-chip" style={{ borderColor: s.color + "33", background: s.bg }}>
            <span className="page-stat-value" style={{ color: s.color }}>{s.value}</span>
            <span className="page-stat-label">{s.label}</span>
          </div>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div className="filter-bar"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.35 }}>
        <div className="filter-group">
          <span className="filter-label">Status:</span>
          {FILTERS.map(f => (
            <motion.button key={f}
              className={"filter-chip" + (filter === f ? " filter-chip--active" : "")}
              onClick={() => setFilter(f)}
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
              {f}
            </motion.button>
          ))}
        </div>
        <div className="filter-group">
          <span className="filter-label">Priority:</span>
          {PRIORITIES.map(p => (
            <motion.button key={p}
              className={"filter-chip" + (priorityFilter === p ? " filter-chip--active" : "")}
              onClick={() => setPriorityFilter(p)}
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
              {p}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Task grid */}
      {loading ? (
        <div className="page-loading">
          <div className="page-loader-ring" style={{ borderTopColor: "#3b82f6" }} />
          <p>Loading tasks…</p>
        </div>
      ) : (
        <motion.div className="task-grid" variants={containerVariants} initial="hidden" animate="visible">
          <AnimatePresence>
            {filtered.length > 0 ? (
              filtered.map((task, i) => (
                <motion.div key={task._id || i} variants={itemVariants} exit={{ opacity: 0, scale: 0.92 }}>
                  <TaskCard {...task} onRefresh={fetchTasks} />
                </motion.div>
              ))
            ) : (
              <motion.div className="empty-state" variants={itemVariants} style={{ gridColumn: "1 / -1" }}>
                <div className="empty-icon">🗂️</div>
                <p className="empty-title">No tasks match your filters</p>
                <p className="empty-sub">Try adjusting filters or create a new task</p>
                <motion.button className="qa-btn qa-btn--primary" onClick={() => setFormOpen(true)}
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} style={{ marginTop: 16 }}>
                  Create Task
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Create Task Modal */}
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
                <h2 className="modal-title">Create New Task</h2>
                <motion.button className="modal-close" onClick={() => setFormOpen(false)}
                  whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }}>✕</motion.button>
              </div>
              <div className="modal-body">
                <label className="form-label">Task Title</label>
                <input type="text" placeholder="What needs to be done?" className="form-input"
                  value={newTask} onChange={e => setNewTask(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addTask()} autoFocus />
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select value={selectedPriority} onChange={e => setSelectedPriority(e.target.value)} className="form-select">
                      <option value="High">🔴 High</option>
                      <option value="Medium">🟡 Medium</option>
                      <option value="Low">🟢 Low</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Due Date</label>
                    <input type="date" className="form-input" value={dueDate} onChange={e => setDueDate(e.target.value)} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <motion.button className="modal-cancel" onClick={() => setFormOpen(false)}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>Cancel</motion.button>
                <motion.button className="modal-submit" onClick={addTask}
                  whileHover={{ scale: 1.03, boxShadow: "0 10px 24px rgba(59,130,246,0.35)" }}
                  whileTap={{ scale: 0.97 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  Create Task
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}

export default Tasks;