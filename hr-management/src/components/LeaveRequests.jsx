import { useState, useEffect } from "react";
import axios from "axios";
import "./LeaveRequests.css";

export default function LeaveRequests() {
  const [requests, setRequests] = useState([]);
  const [notes, setNotes] = useState({}); 

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/leave-requests");
      setRequests(res.data);
    } catch (err) {
      console.error("Error fetching leave requests:", err);
    }
  };

  const handleDecision = async (id, decision) => {
    try {
      await axios.put(`http://localhost:5000/api/leave-requests/${id}`, {
        status: decision,
        rejection_note: decision === "Rejected" ? notes[id] || "" : null
      });
      alert(`Leave ${decision.toLowerCase()}!`);
      fetchRequests(); // refresh table
    } catch (err) {
      console.error(err);
      alert("Error updating leave request");
    }
  };

  return (
    <div className="leave-container">
      <h2>Leave Requests</h2>
      <table>
        <thead>
          <tr>
            <th>Employee</th>
            <th>From</th>
            <th>To</th>
            <th>Reason</th>
            <th>Status</th>
            <th>Rejection Note</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {requests.map(req => (
            <tr key={req.id}>
              <td>{req.employee_name}</td>
              <td>{req.start_date}</td>
              <td>{req.end_date}</td>
              <td>{req.reason}</td>
              <td>{req.status}</td>
              <td>
                {req.status === "Rejected" || req.status === "Approved" ? (
                  req.rejection_note || ""
                ) : (
                  <input
                    type="text"
                    placeholder="Note if rejecting"
                    value={notes[req.id] || ""}
                    onChange={e =>
                      setNotes({ ...notes, [req.id]: e.target.value })
                    }
                  />
                )}
              </td>
              <td>
                
                <button onClick={() => handleDecision(req.id, "Approved")}>Approve</button>
                <button onClick={() => handleDecision(req.id, "Rejected")}>Reject</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


