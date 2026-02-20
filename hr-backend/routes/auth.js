import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { pool } from "../db.js";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASS, 
  },
});
router.post("/send-otp", async (req, res) => {
  try {
    const { username, password } = req.body;
    const exists = await pool.query(
      "SELECT id FROM users WHERE username=$1",
      [username]
    );
    if (exists.rows.length > 0)
      return res.status(400).json({ message: "User already exists" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (username,password,otp,is_verified,is_google) VALUES ($1,$2,$3,false,false)",
      [username, hash, otp]
    );

    try {
      await transporter.sendMail({
        to: "mrsarvesh03082003@gmail.com",
        subject: "Registration OTP",
        text: `OTP for ${username} is: ${otp}`,
      });
    } catch (err) {
      console.error("Mail error:", err);
      return res.status(500).json({ message: "Failed to send OTP email" });
    }

    res.json({ success: true, message: "OTP sent" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/verify-otp", async (req, res) => {
  const { username, otp } = req.body;

  const user = await pool.query(
    "SELECT id FROM users WHERE username=$1 AND otp=$2",
    [username, otp]
  );

  if (user.rows.length === 0)
    return res.status(400).json({ message: "Invalid OTP" });

  await pool.query(
    "UPDATE users SET is_verified=true, otp=NULL WHERE username=$1",
    [username]
  );

  res.json({ success: true, message: "Verified" });
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = await pool.query(
    "SELECT * FROM users WHERE username=$1",
    [username]
  );

  if (user.rows.length === 0)
    return res.status(400).json({ message: "User not found" });

  if (!user.rows[0].is_verified)
    return res.status(400).json({ message: "Verify OTP first" });

  const match = await bcrypt.compare(password, user.rows[0].password);
  if (!match)
    return res.status(400).json({ message: "Wrong password" });

  const token = jwt.sign(
    { id: user.rows[0].id, email: username },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({ success: true, token });
});

router.post("/google", async (req, res) => {
  try {
    const { token } = req.body;

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const { email, name } = ticket.getPayload();

    let user = await pool.query("SELECT id FROM users WHERE username=$1", [
      email,
    ]);

    if (user.rows.length === 0) {
      await pool.query(
        "INSERT INTO users (username,is_verified,is_google) VALUES ($1,true,true)",
        [email]
      );
    }

    const jwtToken = jwt.sign({ email }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.json({ success: true, token: jwtToken, email, name });
  } catch (err) {
    console.error("Google login error:", err);
    res.status(401).json({ message: "Google authentication failed" });
  }
});

router.post("/forgot-password/send-otp", async (req, res) => {
  const { username } = req.body;
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  const user = await pool.query("SELECT id FROM users WHERE username=$1", [
    username,
  ]);

  if (user.rows.length === 0)
    return res.status(400).json({ message: "User not found" });

  await pool.query("UPDATE users SET otp=$1 WHERE username=$2", [otp, username]);

  try {
    await transporter.sendMail({
      to: "mrsarvesh03082003@gmail.com",
      subject: "Password Reset OTP",
      text: `OTP to reset password for ${username} is: ${otp}`,
    });
  } catch (err) {
    console.error("Mail error:", err);
    return res.status(500).json({ message: "Failed to send OTP email" });
  }

  res.json({ success: true, message: "OTP sent" });
});

router.post("/forgot-password/reset", async (req, res) => {
  const { username, otp, newPassword } = req.body;

  const user = await pool.query(
    "SELECT id FROM users WHERE username=$1 AND otp=$2",
    [username, otp]
  );

  if (user.rows.length === 0)
    return res.status(400).json({ message: "Invalid OTP" });

  const hash = await bcrypt.hash(newPassword, 10);

  await pool.query(
    "UPDATE users SET password=$1, otp=NULL WHERE username=$2",
    [hash, username]
  );

  res.json({ success: true, message: "Password reset successfully" });
});

export default router;


