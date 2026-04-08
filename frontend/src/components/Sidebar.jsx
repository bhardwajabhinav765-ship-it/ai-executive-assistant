import { motion } from "framer-motion";
import { NavLink, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import API from "../services/api";

// ─── Icons ────────────────────────────────────────────────────────────────────
const DashboardIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
);

const TasksIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
  </svg>
);

const RemindersIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
);

const NotesIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
  </svg>
);

const ChatIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);

const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

// ─── Nav config ───────────────────────────────────────────────────────────────
const navItems = [
  { icon: <DashboardIcon />, label: "Dashboard", path: "/dashboard" },
  { icon: <TasksIcon />,     label: "Tasks",     path: "/tasks" },
  { icon: <RemindersIcon />, label: "Reminders", path: "/reminders", badgeKey: "reminders" },
  { icon: <NotesIcon />,     label: "Notes",     path: "/notes" },
  { icon: <ChatIcon />,      label: "Chat",      path: "/chat" },
];

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function Sidebar({ handleLogout }) {
  const [reminderCount, setReminderCount] = useState(0);
  const navigate = useNavigate();

  // Dynamically fetch reminder badge count
  useEffect(() => {
    const fetchReminders = async () => {
      try {
        const username = localStorage.getItem("userName");
        const res = await API.get(`/reminders/${username}`);
        const pending = (res.data || []).filter(r => !r.done).length;
        setReminderCount(pending);
      } catch {
        setReminderCount(3); // fallback demo value
      }
    };
    fetchReminders();
    const interval = setInterval(fetchReminders, 30_000);
    return () => clearInterval(interval);
  }, []);

  const userName = localStorage.getItem("userName") || "Admin";
  const initial = userName[0].toUpperCase();

  return (
    <motion.div
      className="sidebar"
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Logo */}
      <div className="sidebar-logo">
        <motion.div
          className="logo-icon"
          whileHover={{ rotate: 10, scale: 1.08 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L2 7l10 5 10-5-10-5z" fill="url(#lg1)"/>
            <path d="M2 17l10 5 10-5" stroke="url(#lg2)" strokeWidth="2" strokeLinecap="round"/>
            <path d="M2 12l10 5 10-5" stroke="url(#lg3)" strokeWidth="2" strokeLinecap="round"/>
            <defs>
              <linearGradient id="lg1" x1="2" y1="2" x2="22" y2="12" gradientUnits="userSpaceOnUse">
                <stop stopColor="#60a5fa"/><stop offset="1" stopColor="#a78bfa"/>
              </linearGradient>
              <linearGradient id="lg2" x1="2" y1="17" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                <stop stopColor="#60a5fa"/><stop offset="1" stopColor="#a78bfa"/>
              </linearGradient>
              <linearGradient id="lg3" x1="2" y1="12" x2="22" y2="17" gradientUnits="userSpaceOnUse">
                <stop stopColor="#60a5fa"/><stop offset="1" stopColor="#a78bfa"/>
              </linearGradient>
            </defs>
          </svg>
        </motion.div>
        <div>
          <span className="logo-name">Nexus</span>
          <span className="logo-tag">Executive</span>
        </div>
      </div>

      <div className="sidebar-divider" />
      <p className="nav-section-label">MAIN MENU</p>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map((item, i) => {
          const badge = item.badgeKey === "reminders" ? reminderCount : null;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                "nav-item" + (isActive ? " nav-item--active" : "")
              }
            >
              {({ isActive }) => (
                <motion.div
                  className="nav-item-inner"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                >
                  {isActive && (
                    <motion.div
                      className="nav-active-bg"
                      layoutId="activeNavBg"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className={"nav-icon" + (isActive ? " nav-icon--active" : "")}>
                    {item.icon}
                  </span>
                  <span className="nav-label">{item.label}</span>
                  {badge > 0 && (
                    <motion.span
                      className="nav-badge"
                      key={badge}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3 + i * 0.05, type: "spring" }}
                    >
                      {badge}
                    </motion.span>
                  )}
                </motion.div>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-spacer" />
      <div className="sidebar-divider" />

      {/* Bottom: user + logout */}
      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="user-avatar">
            <span>{initial}</span>
            <div className="user-online-dot" />
          </div>
          <div className="user-info">
            <span className="user-name">{userName}</span>
            <span className="user-role">Pro Plan</span>
          </div>
        </div>

        <motion.button
          className="sidebar-logout-btn"
          onClick={handleLogout}
          whileHover={{ scale: 1.04, x: 3 }}
          whileTap={{ scale: 0.96 }}
          title="Sign Out"
        >
          <LogoutIcon />
        </motion.button>
      </div>
    </motion.div>
  );
}

export default Sidebar;