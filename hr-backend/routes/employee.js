import express from "express";
import multer from "multer";
import crypto from "crypto";
import fs from "fs";
import { pool } from "../db.js";

const router = express.Router();

if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads"),
  filename: (req, file, cb) => {
    const id = crypto.randomBytes(6).toString("hex");
    cb(null, `${file.fieldname}-${id}-${file.originalname}`);
  },
});

const upload = multer({ storage });

router.post(
  "/add",
  upload.fields([
    { name: "mark10", maxCount: 1 },
    { name: "mark12", maxCount: 1 },
    { name: "bachelorMark", maxCount: 1 },
    { name: "panImage", maxCount: 1 },
    { name: "aadhaarImage", maxCount: 1 },
    { name: "cv", maxCount: 1 },
    { name: "experienceCertificate", maxCount: 1 },
    { name: "userImage", maxCount: 1 },
  ]),
  async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const b = req.body;
      const f = req.files;

      const emailCheck = await client.query(
        "SELECT id FROM employees WHERE email=$1",
        [b.email]
      );

      if (emailCheck.rowCount > 0) {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }

      const empRes = await client.query(
        `INSERT INTO employees
         (name, email, address, aadhaar, pan, role, experience)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         RETURNING id`,
        [
          b.name,
          b.email,
          b.address,
          b.aadhaar,
          b.pan,
          b.role,
          b.experience,
        ]
      );

      const employeeId = empRes.rows[0].id;

      const education = [
        ["10th", b.school10, null, b.percent10, f?.mark10?.[0]?.filename],
        ["12th", b.school12, null, b.percent12, f?.mark12?.[0]?.filename],
        [
          "bachelor",
          b.bachelorCollege,
          b.bachelorUniversity,
          b.bachelorPercent,
          f?.bachelorMark?.[0]?.filename,
        ],
      ];

      for (const edu of education) {
        await client.query(
          `INSERT INTO education_details
           (employee_id, level, school_college, university, percentage, marksheet_file)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [employeeId, ...edu]
        );
      }

      await client.query(
        `INSERT INTO documents
         (employee_id, pan_image, aadhaar_image, profile_photo, cv, experience_certificate)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [
          employeeId,
          f?.panImage?.[0]?.filename,
          f?.aadhaarImage?.[0]?.filename,
          f?.userImage?.[0]?.filename,
          f?.cv?.[0]?.filename,
          f?.experienceCertificate?.[0]?.filename,
        ]
      );

      await client.query("COMMIT");

      res.status(201).json({
        success: true,
        message: "Employee added successfully",
        employeeId,
      });
    } catch (err) {
      await client.query("ROLLBACK");
      console.error(err);
      res.status(500).json({ success: false, message: "Database error" });
    } finally {
      client.release();
    }
  }
);

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        e.id,
        e.name,
        e.role,
        d.profile_photo
      FROM employees e
      LEFT JOIN documents d ON d.employee_id = e.id
      ORDER BY e.id DESC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch employees" });
  }
});


router.get("/dashboard/count", async (req, res) => {
  const result = await pool.query("SELECT COUNT(*) FROM employees");
  res.json(result.rows[0]);
});

export default router;
