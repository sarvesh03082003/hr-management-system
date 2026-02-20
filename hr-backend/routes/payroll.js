import express from "express";
import { pool } from "../db.js";
import Razorpay from "razorpay";
import crypto from "crypto";

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

router.get("/employees", async (req, res) => {
  const result = await pool.query(
    "SELECT id, name, upi_id FROM employees ORDER BY name"
  );
  res.json(result.rows);
});
router.post("/add", async (req, res) => {
  const { employee_id, gross_pay, cash_advance, deduction, status } = req.body;

  const net_pay =
    Number(gross_pay) -
    Number(cash_advance || 0) -
    Number(deduction || 0);

  await pool.query(
    `INSERT INTO payroll
     (employee_id, gross_pay, cash_advance, deduction, net_pay, status)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [
      employee_id,
      gross_pay,
      cash_advance || 0,
      deduction || 0,
      net_pay,
      status,
    ]
  );

  res.json({ success: true });
});

router.put("/update/:id", async (req, res) => {
  const { id } = req.params;
  const { gross_pay, cash_advance, deduction, status } = req.body;

  const net_pay =
    Number(gross_pay) -
    Number(cash_advance || 0) -
    Number(deduction || 0);

  await pool.query(
    `UPDATE payroll
     SET gross_pay=$1, cash_advance=$2, deduction=$3, net_pay=$4, status=$5
     WHERE id=$6`,
    [
      gross_pay,
      cash_advance || 0,
      deduction || 0,
      net_pay,
      status,
      id,
    ]
  );

  res.json({ success: true });
});

router.delete("/delete/:id", async (req, res) => {
  await pool.query("DELETE FROM payroll WHERE id=$1", [req.params.id]);
  res.json({ success: true });
});

router.get("/history", async (req, res) => {
  const { employee_id, status, month } = req.query;

  let query = `
    SELECT p.*, e.name
    FROM payroll p
    JOIN employees e ON p.employee_id = e.id
    WHERE 1=1
  `;
  const values = [];

  if (employee_id) {
    values.push(employee_id);
    query += ` AND p.employee_id=$${values.length}`;
  }

  if (status) {
    values.push(status);
    query += ` AND p.status=$${values.length}`;
  }

  if (month) {
    values.push(month);
    query += ` AND TO_CHAR(p.created_at,'YYYY-MM')=$${values.length}`;
  }

  query += " ORDER BY p.created_at DESC";

  const result = await pool.query(query, values);
  res.json(result.rows);
});

router.post("/pay/create-order", async (req, res) => {
  const { payroll_id, amount } = req.body;

  const order = await razorpay.orders.create({
    amount: amount * 100, // paise
    currency: "INR",
    receipt: `payroll_${payroll_id}`,
  });

  res.json(order);
});

router.post("/pay/verify", async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    payroll_id,
  } = req.body;

  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");

  if (expected !== razorpay_signature) {
    return res.status(400).json({ success: false });
  }

  await pool.query(
    "UPDATE payroll SET status='Paid' WHERE id=$1",
    [payroll_id]
  );

  res.json({ success: true });
});

export default router;
