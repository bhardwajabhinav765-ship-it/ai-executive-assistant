import { useEffect, useState, useMemo } from "react";
import "./Dashboard.css";
import TaskCard from "../components/TaskCard";
import PageTransition from "../components/PageTransition";
import API from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";

// Animated counter hook
function useCounter(target, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (target === 0) { setCount(0); return; }
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

const PALETTE = {
  blue:   "#3b82f6",
  purple: "#8b5cf6",
  cyan:   "#06b6d4",
  green:  "#10b981",
  amber:  "#f59e0b",
  red:    "#ef4444",
};

const statCards = (tasks, stats) => [
  { label: "Total Tasks",   value: tasks.length,  icon: "📋", color: PALETTE.blue,   gradient: "linear-gradient(135deg,#dbeafe,#ede9fe)" },
  { label: "In Progress",   value: stats.pending, icon: "⏳", color: PALETTE.amber,  gradient: "linear-gradient(135deg,#fef3c7,#fde8d8)" },
  { label: "Completed",     value: stats.done,    icon: "✅", color: PALETTE.green,  gradient: "linear-gradient(135deg,#d1fae5,#cffafe)" },
  { label: "High Priority", value: stats.high,    icon: "🔥", color: PALETTE.red,    gradient: "linear-gradient(135deg,#fee2e2,#fce7f3)" },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

function StatCard({ label, value, icon, color, gradient }) {
  const count = useCounter(value);
  return (
    <motion.div className="stat-card" variants={itemVariants}
      whileHover={{ y: -6, boxShadow: `0 20px 40px ${color}28` }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}>
      <div className="stat-icon-wrap" style={{ background: gradient }}>
        <span className="stat-icon">{icon}</span>
      </div>
      <div className="stat-content">
        <motion.h2 className="stat-value" style={{ color }}>{count}</motion.h2>
        <p className="stat-label">{label}</p>
      </div>
      <div className="stat-sparkline" style={{ background: gradient, borderColor: color + "22" }} />
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="tooltip-label">{payload[0].name}</p>
        <p className="tooltip-value">{payload[0].value}</p>
      </div>
    );
  }
  return null;
};

function Dashboard({ handleLogout }) {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("Medium");
  const [selectedStatus, setSelectedStatus] = useState("Pending");
  const [dueDate, setDueDate] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  const fetchTasks = async () => {
    try {
      const username = localStorage.getItem("userName");
      const res = await API.get(`/tasks/${username}`);
      setTasks(res.data);
    } catch (error) { console.error("Error fetching tasks:", error); }
  };

  const addTask = async () => {
    if (!newTask.trim()) return;
    try {
      const username = localStorage.getItem("userName");
      await API.post("/tasks", { title: newTask, priority: selectedPriority, status: selectedStatus, dueDate, username });
      setNewTask(""); setDueDate(""); setSelectedPriority("Medium"); setSelectedStatus("Pending");
      setFormOpen(false);
      fetchTasks();
    } catch (error) { console.error("Error adding task:", error); }
  };

  useEffect(() => { fetchTasks(); }, []);
  useEffect(() => { document.body.classList.toggle("dark-mode", darkMode); }, [darkMode]);

  const filteredTasks = useMemo(() =>
    tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase())),
    [tasks, search]);

  const stats = useMemo(() => ({
    pending: tasks.filter(t => t.status === "Pending").length,
    done:    tasks.filter(t => t.status === "Done").length,
    high:    tasks.filter(t => t.priority === "High").length,
  }), [tasks]);

  const statusData   = [{ name: "Pending", value: stats.pending }, { name: "Done", value: stats.done }];
  const priorityData = [
    { name: "High",   value: stats.high },
    { name: "Medium", value: tasks.filter(t => t.priority === "Medium").length },
    { name: "Low",    value: tasks.filter(t => t.priority === "Low").length },
  ];
  const PIE_COLORS = [PALETTE.blue, PALETTE.green];

  const userName = localStorage.getItem("userName") || "User";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : hour < 21 ? "Good Evening" : "Good Night";
  const greetingEmoji = hour < 12 ? "☀️" : hour < 17 ? "⚡" : hour < 21 ? "🌙" : "✨";

  const activity = [
    { icon: "✅", text: "Investor call marked as completed", time: "2m ago",  color: PALETTE.green },
    { icon: "📝", text: "New note added for client meeting",  time: "18m ago", color: PALETTE.blue },
    { icon: "🔔", text: "Reminder set for product review",   time: "1h ago",  color: PALETTE.amber },
    { icon: "🎯", text: "Q2 planning task assigned",         time: "3h ago",  color: PALETTE.purple },
  ];

  return (
    <PageTransition>
      {/* TOPBAR */}
      <motion.div className="topbar"
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
        <div className="topbar-left">
          <h1 className="topbar-title">Executive Dashboard</h1>
          <p className="topbar-subtitle">{greetingEmoji} {greeting}, <strong>{userName}</strong></p>
        </div>

        <div className="topbar-right">
          <div className="search-wrap">
            <svg className="search-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input type="text" placeholder="Search tasks…" className="search-input"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          <motion.button className="icon-btn" onClick={() => setDarkMode(!darkMode)}
            whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.93 }}>
            {darkMode ? "☀️" : "🌙"}
          </motion.button>

          <motion.button className="icon-btn" whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.93 }}>
            🔔
          </motion.button>

          <motion.button className="logout-btn" onClick={handleLogout}
            whileHover={{ scale: 1.03, boxShadow: "0 8px 20px rgba(239,68,68,0.25)" }}
            whileTap={{ scale: 0.97 }}>
            Sign Out
          </motion.button>
        </div>
      </motion.div>

      {/* Quick actions */}
      <motion.div className="quick-actions"
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
        <motion.button className="qa-btn qa-btn--primary" onClick={() => setFormOpen(true)}
          whileHover={{ scale: 1.04, boxShadow: "0 10px 24px rgba(59,130,246,0.35)" }}
          whileTap={{ scale: 0.96 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Task
        </motion.button>
        <motion.button className="qa-btn" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Set Reminder
        </motion.button>
        <motion.button className="qa-btn" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          Add Note
        </motion.button>
        <motion.button className="qa-btn" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          Analytics
        </motion.button>
      </motion.div>

      {/* STAT CARDS */}
      <motion.div className="stats-grid"
        variants={containerVariants} initial="hidden" animate="visible">
        {statCards(tasks, stats).map((s, i) => <StatCard key={i} {...s} />)}
      </motion.div>

      {/* CHARTS + ACTIVITY */}
      <motion.div className="mid-row"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>

        <div className="chart-card">
          <div className="card-header">
            <h2 className="card-title">Task Status</h2>
            <span className="card-badge">{tasks.length} total</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={48} outerRadius={72}
                dataKey="value" paddingAngle={4} strokeWidth={0}>
                {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            {statusData.map((d, i) => (
              <div key={i} className="legend-item">
                <div className="legend-dot" style={{ background: PIE_COLORS[i] }} />
                <span>{d.name}</span>
                <strong>{d.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <div className="card-header">
            <h2 className="card-title">Priority Breakdown</h2>
            <span className="card-badge">By level</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={priorityData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {priorityData.map((_, i) => (
                  <Cell key={i} fill={[PALETTE.red, PALETTE.amber, PALETTE.green][i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="activity-card">
          <div className="card-header">
            <h2 className="card-title">Recent Activity</h2>
            <span className="card-badge">Live</span>
          </div>
          <div className="activity-list">
            {activity.map((a, i) => (
              <motion.div key={i} className="activity-item"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.07 }}>
                <div className="activity-icon" style={{ background: a.color + "18", color: a.color }}>
                  {a.icon}
                </div>
                <div className="activity-content">
                  <p className="activity-text">{a.text}</p>
                  <span className="activity-time">{a.time}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* CREATE TASK MODAL */}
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
                    <label className="form-label">Status</label>
                    <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)} className="form-select">
                      <option value="Pending">⏳ Pending</option>
                      <option value="Done">✅ Done</option>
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

      {/* TASKS SECTION */}
      <motion.div className="tasks-section"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.5 }}>
        <div className="section-header">
          <div>
            <h2 className="section-title">Recent Tasks</h2>
            <p className="section-sub">{filteredTasks.length} task{filteredTasks.length !== 1 ? "s" : ""} found</p>
          </div>
          <motion.button className="qa-btn qa-btn--primary" onClick={() => setFormOpen(true)}
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Task
          </motion.button>
        </div>

        <motion.div className="task-grid" variants={containerVariants} initial="hidden" animate="visible">
          <AnimatePresence>
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task, index) => (
                <motion.div key={task._id || index} variants={itemVariants}
                  exit={{ opacity: 0, scale: 0.9 }}>
                  <TaskCard {...task} />
                </motion.div>
              ))
            ) : (
              <motion.div className="empty-state" variants={itemVariants}
                style={{ gridColumn: "1 / -1" }}>
                <div className="empty-icon">📭</div>
                <p className="empty-title">No tasks found</p>
                <p className="empty-sub">Create your first task to get started</p>
                <motion.button className="qa-btn qa-btn--primary" onClick={() => setFormOpen(true)}
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  style={{ marginTop: 16 }}>
                  Create Task
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </PageTransition>
  );
}

export default Dashboard;