import { useState } from "react";
import AddEmployee from "./AddEmployee";
import Payroll from "./Payroll";
import Attendance from "./Attendance";
import LeaveRequests from "./LeaveRequests";
import DashboardHome from "./DashboardHome";
import Projects from "./Projects";
import "./Dashboard.css";

export default function Dashboard() {
  const [view, setView] = useState("home");

  const logout = () => {
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  return (
    <div className="dashboard">
      <div className="topbar">
        <h2>HR Management</h2>
        <button onClick={logout}>Logout</button>
      </div>

      <div className="sidebar">
        <button onClick={() => setView("home")}>📊 Dashboard</button>
        <button onClick={() => setView("employee")}>➕ Add Employee</button>
        <button onClick={() => setView("payroll")}>💰 Payroll</button>
        <button onClick={() => setView("attendance")}>📝 Attendance</button>
        <button onClick={() => setView("leave")}>📩 Leave</button>
        <button onClick={() => setView("projects")}>📁 Projects</button>
      </div>

      <div className="content">
        {view === "home" && <DashboardHome />}
        {view === "employee" && <AddEmployee />}
        {view === "payroll" && <Payroll />}
        {view === "attendance" && <Attendance />}
        {view === "leave" && <LeaveRequests />}
        {view === "projects" && <Projects />}
      </div>
    </div>
  );
}


