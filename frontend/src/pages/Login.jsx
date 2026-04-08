import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, UserCircle2, Sparkles } from "lucide-react";

function Login({ handleLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const validUsers = [
    {
      username: "abhinav",
      password: "12345",
    },
    {
      username: "admin",
      password: "admin123",
    },
  ];

  const onSubmit = () => {
    const matchedUser = validUsers.find(
      (user) =>
        user.username === username.toLowerCase() &&
        user.password === password
    );

    if (!matchedUser) {
      setError("Invalid username or password");
      return;
    }

    localStorage.setItem("userName", matchedUser.username);
    localStorage.setItem("isLoggedIn", "true");
    handleLogin();
  };

  return (
    <div className="login-page">
      <motion.div
        className="login-left"
        initial={{ opacity: 0, x: -80 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1>
          Welcome to <span>Executive AI Assistant</span>
        </h1>

        <p>
          Manage tasks, reminders, productivity and workflow with a modern executive dashboard.
        </p>

        <div className="login-features">
          <div className="login-feature">
            <ShieldCheck size={20} />
            <span>Secure Login Experience</span>
          </div>

          <div className="login-feature">
            <Sparkles size={20} />
            <span>AI Powered Task Insights</span>
          </div>

          <div className="login-feature">
            <UserCircle2 size={20} />
            <span>Personalized Dashboard Greeting</span>
          </div>
        </div>
      </motion.div>

      <div className="login-right">
        <motion.div
          className="login-card"
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h2>Login</h2>
          <p>Continue to your executive workspace</p>

          <input
            type="text"
            placeholder="Enter username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <p className="login-error">{error}</p>}

          <button onClick={onSubmit}>Enter Dashboard</button>

          <div className="login-footer">
            Demo Login: abhinav / 12345
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Login;


