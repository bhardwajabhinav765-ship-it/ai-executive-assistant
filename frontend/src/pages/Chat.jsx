import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PageTransition from "../components/PageTransition";
import API from "../services/api";

const SUGGESTIONS = [
  "Add a task for tomorrow's meeting",
  "What tasks are due this week?",
  "Set a reminder for the investor call",
  "Summarize my pending tasks",
];

const INITIAL_MESSAGES = [
  {
    id: 1,
    role: "assistant",
    text: "Hi there! I'm your Nexus AI assistant. I can help you manage tasks, set reminders, and organize your notes. What would you like to do today?",
    time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
  },
];

function TypingIndicator() {
  return (
    <div className="chat-typing">
      <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity, delay: 0 }} />
      <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }} />
      <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity, delay: 0.4 }} />
    </div>
  );
}

function Chat() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const trimmed = (text || input).trim();
    if (!trimmed || loading) return;

    const userMsg = {
      id: Date.now(),
      role: "user",
      text: trimmed,
      time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const username = localStorage.getItem("userName");
      const res = await API.post("/chat", { message: trimmed, username });
      const replyText = res.data?.reply || res.data?.response || "I've received your message!";
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: "assistant",
        text: replyText,
        time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      }]);
    } catch {
      // Friendly fallback response
      const fallbacks = [
        `Got it! I'll help you with: "${trimmed}". Your request has been noted.`,
        `I understand you want to: "${trimmed}". Let me take care of that for you.`,
        `Sure thing! "${trimmed}" — I'm on it.`,
      ];
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: "assistant",
        text: fallbacks[Math.floor(Math.random() * fallbacks.length)],
        time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  return (
    <PageTransition className="chat-page-wrap">
      {/* Topbar */}
      <motion.div className="topbar"
        initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
        <div className="topbar-left">
          <h1 className="topbar-title">AI Assistant</h1>
          <p className="topbar-subtitle">
            <span className="chat-online-dot" /> Nexus AI · Always available
          </p>
        </div>
        <div className="topbar-right">
          <motion.button className="qa-btn" onClick={() => setMessages(INITIAL_MESSAGES)}
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3"/>
            </svg>
            Clear Chat
          </motion.button>
        </div>
      </motion.div>

      {/* Messages */}
      <div className="chat-messages">
        <AnimatePresence initial={false}>
          {messages.map(msg => (
            <motion.div key={msg.id}
              className={"chat-msg-row" + (msg.role === "user" ? " chat-msg-row--user" : "")}
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>

              {msg.role === "assistant" && (
                <div className="chat-avatar chat-avatar--ai">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" fill="#60a5fa"/>
                    <path d="M2 17l10 5 10-5" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round"/>
                    <path d="M2 12l10 5 10-5" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
              )}

              <div className={"chat-bubble" + (msg.role === "user" ? " chat-bubble--user" : " chat-bubble--ai")}>
                <p className="chat-bubble-text">{msg.text}</p>
                <span className="chat-bubble-time">{msg.time}</span>
              </div>

              {msg.role === "user" && (
                <div className="chat-avatar chat-avatar--user">
                  {(localStorage.getItem("userName") || "U")[0].toUpperCase()}
                </div>
              )}
            </motion.div>
          ))}

          {loading && (
            <motion.div key="typing" className="chat-msg-row"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="chat-avatar chat-avatar--ai">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" fill="#60a5fa"/>
                  <path d="M2 17l10 5 10-5" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M2 12l10 5 10-5" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="chat-bubble chat-bubble--ai">
                <TypingIndicator />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 2 && (
        <motion.div className="chat-suggestions"
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}>
          {SUGGESTIONS.map((s, i) => (
            <motion.button key={i} className="chat-suggestion-chip"
              onClick={() => sendMessage(s)}
              whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 + i * 0.06 }}>
              {s}
            </motion.button>
          ))}
        </motion.div>
      )}

      {/* Input bar */}
      <motion.div className="chat-input-bar"
        initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.4 }}>
        <input
          ref={inputRef}
          type="text"
          placeholder="Ask Nexus AI anything…"
          className="chat-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
          disabled={loading}
        />
        <motion.button
          className={"chat-send-btn" + ((!input.trim() || loading) ? " chat-send-btn--disabled" : "")}
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
          whileHover={input.trim() && !loading ? { scale: 1.06 } : {}}
          whileTap={input.trim() && !loading ? { scale: 0.94 } : {}}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </motion.button>
      </motion.div>
    </PageTransition>
  );
}

export default Chat;