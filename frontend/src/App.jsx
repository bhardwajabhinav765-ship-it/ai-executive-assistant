import { useState, useEffect, lazy, Suspense } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Login from "./pages/Login";
import AppLayout from "./layouts/AppLayout";
import PageLoader from "./components/PageLoader";

// Lazy-loaded pages
const Dashboard  = lazy(() => import("./pages/Dashboard"));
const Tasks      = lazy(() => import("./pages/Tasks"));
const Reminders  = lazy(() => import("./pages/Reminders"));
const Notes      = lazy(() => import("./pages/Notes"));
const Chat       = lazy(() => import("./pages/Chat"));

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("isLoggedIn") === "true") {
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = () => {
    localStorage.setItem("isLoggedIn", "true");
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return <Login handleLogin={handleLogin} />;
  }

  return (
    <Router>
      <AppLayout handleLogout={handleLogout}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/"           element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard"  element={<Dashboard handleLogout={handleLogout} />} />
            <Route path="/tasks"      element={<Tasks />} />
            <Route path="/reminders"  element={<Reminders />} />
            <Route path="/notes"      element={<Notes />} />
            <Route path="/chat"       element={<Chat />} />
            <Route path="*"           element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Suspense>
      </AppLayout>
    </Router>
  );
}

export default App;