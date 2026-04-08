import { useState } from "react";
import API from "../services/api";

function ChatBox() {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [status, setStatus] = useState("Pending");
  const [dueDate, setDueDate] = useState("");

  const handleSubmit = async () => {
    if (!title) return;

    try {
      await API.post("/tasks", {
        title,
        priority,
        status,
        dueDate,
      });

      setTitle("");
      setPriority("Medium");
      setStatus("Pending");
      setDueDate("");

      window.location.reload();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="chat-card">
      <h2>Create New Task</h2>

      <div className="task-form">
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="task-input"
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="task-select"
        >
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="task-select"
        >
          <option value="Pending">Pending</option>
          <option value="Done">Done</option>
        </select>

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="task-input"
        />

        <button onClick={handleSubmit} className="send-btn">
          Add Task
        </button>
      </div>
    </div>
  );
}

export default ChatBox;