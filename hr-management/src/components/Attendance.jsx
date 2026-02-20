import { useState, useEffect } from "react";
import axios from "axios";
import "./Attendance.css";

export default function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [filterStatus, setFilterStatus] = useState(""); // For filtering
  useEffect(() => {
    if (!selectedDate) return;

    axios
      .get(`http://localhost:5000/api/attendance/employees?date=${selectedDate}`)
      .then(res => {
        const data = res.data;
        const statusMap = {};
        data.forEach(emp => {
          statusMap[emp.id] = emp.status || "Absent";
        });

        setEmployees(data);
        setAttendance(statusMap);
      })
      .catch(err => console.error("Error fetching employees:", err));
  }, [selectedDate]);
  const handleSave = async () => {
    try {
      const records = employees.map(emp => ({
        employee_id: emp.id,
        date: selectedDate,
        status: attendance[emp.id] || "Absent",
      }));

      await axios.post("http://localhost:5000/api/attendance", { records });
      alert("Attendance saved!");
    } catch (err) {
      console.error(err);
      alert("Error saving attendance");
    }
  };
  const filteredEmployees = filterStatus
    ? employees.filter(emp => (attendance[emp.id] || "Absent") === filterStatus)
    : employees;

  return (
    <div className="attendance-container">
      <h2>Attendance</h2>

      <div className="attendance-controls">
        <label>
          Select Date:{" "}
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
          />
        </label>

        <label>
          Filter by Status:{" "}
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
          >
            <option value="">All</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Sick">Sick</option>
            <option value="Work From Home">WFH</option>
          </select>
        </label>
      </div>

      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>Name</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {filteredEmployees.map(emp => (
            <tr key={emp.id}>
              <td>{emp.name}</td>
              <td>
                <select
                  value={attendance[emp.id] || "Absent"}
                  onChange={e =>
                    setAttendance({ ...attendance, [emp.id]: e.target.value })
                  }
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Sick">Sick</option>
                  <option value="Work From Home">WFH</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={handleSave}>Save Attendance</button>
    </div>
  );
}



