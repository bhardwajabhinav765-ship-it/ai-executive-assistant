import Sidebar from "../components/Sidebar";

function AppLayout({ children, handleLogout }) {
  return (
    <div className="dashboard-layout">
      {/* Ambient background blobs */}
      <div className="bg-blob bg-blob--1" />
      <div className="bg-blob bg-blob--2" />
      <div className="bg-blob bg-blob--3" />

      <Sidebar handleLogout={handleLogout} />

      <div className="main-section">
        {children}
      </div>
    </div>
  );
}

export default AppLayout;