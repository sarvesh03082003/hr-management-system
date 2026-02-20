import { useEffect, useState } from "react";
import axios from "axios";
import "./Payroll.css";

export default function Payroll() {
  const [employees, setEmployees] = useState([]);
  const [history, setHistory] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [payroll, setPayroll] = useState({
    employee_id: "",
    gross_pay: "",
    cash_advance: "",
    deduction: "",
    status: "Unpaid",
  });

  const [filters, setFilters] = useState({
    employee_id: "",
    status: "",
    month: "",
  });

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/payroll/employees")
      .then(res => setEmployees(res.data));
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [filters]);

  const fetchHistory = async () => {
    const res = await axios.get(
      "http://localhost:5000/api/payroll/history",
      { params: filters }
    );
    setHistory(res.data);
  };

  const handleChange = e =>
    setPayroll({ ...payroll, [e.target.name]: e.target.value });

  const handleFilterChange = e =>
    setFilters({ ...filters, [e.target.name]: e.target.value });

  const netPay =
    Number(payroll.gross_pay || 0) -
    Number(payroll.cash_advance || 0) -
    Number(payroll.deduction || 0);

  const submitPayroll = async () => {
    await axios.post(
      "http://localhost:5000/api/payroll/add",
      payroll
    );
    resetForm();
    fetchHistory();
  };

  const startEdit = p => {
    if (p.status === "Paid") return; // extra safety
    setEditingId(p.id);
    setPayroll({
      employee_id: p.employee_id,
      gross_pay: p.gross_pay,
      cash_advance: p.cash_advance,
      deduction: p.deduction,
      status: p.status,
    });
  };

  const updatePayroll = async () => {
    await axios.put(
      `http://localhost:5000/api/payroll/update/${editingId}`,
      payroll
    );
    resetForm();
    fetchHistory();
  };

  const deletePayroll = async id => {
    if (!window.confirm("Delete payroll?")) return;
    await axios.delete(
      `http://localhost:5000/api/payroll/delete/${id}`
    );
    fetchHistory();
  };

  const resetForm = () => {
    setEditingId(null);
    setPayroll({
      employee_id: "",
      gross_pay: "",
      cash_advance: "",
      deduction: "",
      status: "Unpaid",
    });
  };

  const loadRazorpay = () =>
    new Promise(resolve => {
      const script = document.createElement("script");
      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      document.body.appendChild(script);
    });

  const paySalary = async p => {
    await loadRazorpay();

    const order = await axios.post(
      "http://localhost:5000/api/payroll/pay/create-order",
      { payroll_id: p.id, amount: p.net_pay }
    );

    const options = {
      key: "rzp_test_S8qHVwAyghcFi2",
      amount: order.data.amount,
      currency: "INR",
      order_id: order.data.id,
      name: "Payroll Sandbox",
      description: `Salary for ${p.name}`,
      handler: async response => {
        await axios.post(
          "http://localhost:5000/api/payroll/pay/verify",
          { ...response, payroll_id: p.id }
        );
        alert("Payment Successful");
        fetchHistory();
      },
    };

    new window.Razorpay(options).open();
  };

  return (
    <div className="payroll-container">
      <h2>Payroll Management</h2>

      <div className="payroll-form">
        <select
          name="employee_id"
          value={payroll.employee_id}
          onChange={handleChange}
        >
          <option value="">Select Employee</option>
          {employees.map(e => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>

        <input
          name="gross_pay"
          type="number"
          placeholder="Gross Pay"
          value={payroll.gross_pay}
          onChange={handleChange}
        />
        <input
          name="cash_advance"
          type="number"
          placeholder="Advance"
          value={payroll.cash_advance}
          onChange={handleChange}
        />
        <input
          name="deduction"
          type="number"
          placeholder="Deduction"
          value={payroll.deduction}
          onChange={handleChange}
        />
        <input value={`Net Pay ₹${netPay}`} disabled />

        {editingId ? (
          <button className="update" onClick={updatePayroll}>
            Update
          </button>
        ) : (
          <button onClick={submitPayroll}>Save</button>
        )}
      </div>

      <h3>Payroll History</h3>

      <div className="filters">
        <select
          name="employee_id"
          value={filters.employee_id}
          onChange={handleFilterChange}
        >
          <option value="">Filter by Employee</option>
          {employees.map(e => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>

        <select
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
        >
          <option value="">Filter by Status</option>
          <option value="Paid">Paid</option>
          <option value="Unpaid">Unpaid</option>
        </select>

        <input
          type="month"
          name="month"
          value={filters.month}
          onChange={handleFilterChange}
        />
      </div>

      <table className="payroll-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Net Pay</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {history.map(p => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>₹{p.net_pay}</td>
              <td>
                <span className={`status-badge ${p.status}`}>
                  {p.status}
                </span>
              </td>

              <td>
                {p.status === "Unpaid" ? (
                  <>
                    <button onClick={() => paySalary(p)}>
                      Pay
                    </button>
                    <button
                      className="update"
                      onClick={() => startEdit(p)}
                    >
                      Edit
                    </button>
                    <button
                      className="delete"
                      onClick={() => deletePayroll(p.id)}
                    >
                      Delete
                    </button>
                  </>
                ) : (
                  <span style={{ color: "green", fontWeight: "bold" }}>
                    Paid ✔
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}





