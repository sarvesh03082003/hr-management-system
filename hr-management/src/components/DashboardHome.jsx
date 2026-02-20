import { useEffect, useState } from "react";
import axios from "axios";

export default function DashboardHome() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/projects/dashboard/count")
      .then((res) => setCount(res.data.count))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="dashboard-home">
      <h3>Total Employees</h3>
      <h1>{count}</h1>
    </div>
  );
}
