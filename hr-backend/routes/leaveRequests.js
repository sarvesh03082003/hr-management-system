import express from "express";
import { pool } from "../db.js";

const router = express.Router();
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT lr.id, lr.employee_id, e.name AS employee_name, lr.start_date, lr.end_date, 
              lr.reason, lr.status, lr.rejection_note
       FROM leave_requests lr
       JOIN employees e ON lr.employee_id = e.id
       ORDER BY lr.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Database error" });
  }
});
router.post("/", async (req, res) => {
  const { employee_id, start_date, end_date, reason } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO leave_requests (employee_id, start_date, end_date, reason)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [employee_id, start_date, end_date, reason]
    );
    res.status(201).json({ success: true, message: "Leave requested", id: result.rows[0].id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Database error" });
  }
});
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { status, rejection_note } = req.body; 
  if (!["Approved", "Rejected"].includes(status)) {
    return res.status(400).json({ success: false, message: "Invalid status" });
  }

  try {
    await pool.query(
      `UPDATE leave_requests
       SET status=$1, rejection_note=$2
       WHERE id=$3`,
      [status, status === "Rejected" ? rejection_note : null, id]
    );
    res.json({ success: true, message: `Leave ${status.toLowerCase()} successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Database error" });
  }
});

export default router;

