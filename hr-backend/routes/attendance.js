import express from "express";
import { pool } from "../db.js";

const router = express.Router();

router.get("/employees", async (req, res) => {
  try {
    const { date } = req.query; 

   
    const empResult = await pool.query("SELECT id, name FROM employees ORDER BY name");
    const employees = empResult.rows;

    if (date) {
 
      const attResult = await pool.query(
        "SELECT employee_id, status FROM attendance WHERE date = $1",
        [date]
      );

      const attendanceMap = {};
      attResult.rows.forEach(a => {
        attendanceMap[a.employee_id] = a.status;
      });

    
      const employeesWithAttendance = employees.map(emp => ({
        ...emp,
        status: attendanceMap[emp.id] || "Absent"
      }));

      return res.json(employeesWithAttendance);
    }

    res.json(employees);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Database error" });
  }
});


router.post("/", async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { records } = req.body;

    for (const r of records) {
      await client.query(
        `INSERT INTO attendance (employee_id, date, status)
         VALUES ($1, $2, $3)
         ON CONFLICT (employee_id, date) DO UPDATE SET status = EXCLUDED.status`,
        [r.employee_id, r.date, r.status]
      );
    }

    await client.query("COMMIT");
    res.json({ success: true, message: "Attendance saved successfully" });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error(err);
    res.status(500).json({ success: false, message: "Database error" });
  } finally {
    client.release();
  }
});

export default router;
