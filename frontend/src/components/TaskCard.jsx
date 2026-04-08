import { motion } from "framer-motion";
import API from "../services/api";

const priorityConfig = {
  High:   { color: "#ef4444", bg: "rgba(239,68,68,0.1)",   icon: "🔴", label: "High" },
  Medium: { color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  icon: "🟡", label: "Medium" },
  Low:    { color: "#10b981", bg: "rgba(16,185,129,0.1)",  icon: "🟢", label: "Low" },
};

const statusConfig = {
  Pending: { color: "#3b82f6", bg: "rgba(59,130,246,0.1)", label: "In Progress" },
  Done:    { color: "#10b981", bg: "rgba(16,185,129,0.1)", label: "Completed" },
};

const avatarColors = ["#3b82f6","#8b5cf6","#06b6d4","#f59e0b","#ef4444","#10b981"];
const getColor = (str) => avatarColors[(str || "").charCodeAt(0) % avatarColors.length];
const getInitial = (str) => (str || "T")[0].toUpperCase();

function TaskCard({ index, title, priority, status, dueDate }, i) {
  const handleDelete = async () => {
    try { await API.delete(`/tasks/${index}`); window.location.reload(); }
    catch (error) { console.log(error); }
  };

  const handleToggleStatus = async () => {
    try {
      const updatedStatus = status === "Pending" ? "Done" : "Pending";
      await API.put(`/tasks/${index}`, { title, priority, status: updatedStatus, dueDate });
      window.location.reload();
    } catch (error) { console.log(error); }
  };

  const pCfg = priorityConfig[priority] || priorityConfig.Medium;
  const sCfg = statusConfig[status] || statusConfig.Pending;
  const isDone = status === "Done";

  const formatDate = (d) => {
    if (!d) return null;
    try {
      return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch { return d; }
  };

  const isOverdue = dueDate && !isDone && new Date(dueDate) < new Date();

  return (
    <motion.div
      className="task-card"
      whileHover={{ y: -5, boxShadow: "0 20px 40px rgba(59,130,246,0.18), 0 8px 16px rgba(15,23,42,0.12)" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {/* Top row */}
      <div className="tc-top">
        <div className="tc-avatar" style={{ background: `linear-gradient(135deg, ${getColor(title)}, ${getColor(title)}99)` }}>
          {getInitial(title)}
        </div>
        <div className="tc-badges">
          <span className="tc-badge" style={{ color: pCfg.color, background: pCfg.bg }}>
            {pCfg.icon} {pCfg.label}
          </span>
          <span className="tc-badge" style={{ color: sCfg.color, background: sCfg.bg }}>
            {sCfg.label}
          </span>
        </div>
      </div>

      {/* Title */}
      <h3 className={"tc-title" + (isDone ? " tc-title--done" : "")}>{title}</h3>

      {/* Due date */}
      {dueDate && (
        <div className={"tc-due" + (isOverdue ? " tc-due--overdue" : "")}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          {isOverdue ? "Overdue · " : "Due · "}{formatDate(dueDate)}
        </div>
      )}

      {/* Progress bar */}
      <div className="tc-progress-track">
        <motion.div
          className="tc-progress-fill"
          initial={{ width: 0 }}
          animate={{ width: isDone ? "100%" : "45%" }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          style={{ background: isDone ? "#10b981" : "linear-gradient(90deg, #3b82f6, #8b5cf6)" }}
        />
      </div>

      {/* Buttons */}
      <div className="tc-actions">
        <motion.button
          className={"tc-btn tc-btn--primary" + (isDone ? " tc-btn--done" : "")}
          onClick={handleToggleStatus}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          {isDone ? (
            <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg> Reopen</>
          ) : (
            <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg> Mark Done</>
          )}
        </motion.button>

        <motion.button
          className="tc-btn tc-btn--ghost"
          onClick={handleDelete}
          whileHover={{ scale: 1.03, color: "#ef4444" }}
          whileTap={{ scale: 0.97 }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
          </svg>
          Delete
        </motion.button>
      </div>
    </motion.div>
  );
}

export default TaskCard;
