import express from "express";
import { pool } from "../db.js";

const router = express.Router();

router.get("/dashboard/count", async (req, res) => {
  const result = await pool.query("SELECT COUNT(*) FROM employees");
  res.json(result.rows[0]);
});
router.post("/", async (req, res) => {
  const { project_name, project_leader, duration } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO projects (project_name, project_leader, duration) VALUES ($1,$2,$3) RETURNING *",
      [project_name, project_leader, duration]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error creating project" });
  }
});
router.get("/", async (req, res) => {
  try {
    const projects = await pool.query("SELECT * FROM projects");
    const projectData = [];

    for (let project of projects.rows) {
      const members = await pool.query(
        `SELECT e.id, e.name, e.role, d.profile_photo, pa.role as project_role
         FROM project_assignments pa
         JOIN employees e ON e.id = pa.employee_id
         LEFT JOIN documents d ON d.employee_id = e.id
         WHERE pa.project_id = $1`,
        [project.id]
      );

      projectData.push({ ...project, members: members.rows });
    }
    res.json(projectData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error fetching projects" });
  }
});
router.post("/:id/assign", async (req, res) => {
  const project_id = req.params.id;
  const { employee_id, role } = req.body;

  try {
    const check = await pool.query(
      `
      SELECT p.id, p.duration, p.created_at
      FROM project_assignments pa
      JOIN projects p ON p.id = pa.project_id
      WHERE pa.employee_id = $1
      `,
      [employee_id]
    );

    if (check.rows.length > 0) {
      const project = check.rows[0];
      const months = parseInt(project.duration);
      const endDate = new Date(project.created_at);
      endDate.setMonth(endDate.getMonth() + months);

      if (new Date() < endDate) {
        return res.status(400).json({
          message: "Employee already assigned to an active project",
        });
      }
    }
    await pool.query(
      "INSERT INTO project_assignments (project_id, employee_id, role) VALUES ($1,$2,$3)",
      [project_id, employee_id, role || "Member"]
    );

    res.json({ message: "Employee assigned successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error assigning employee" });
  }
});


export default router;

