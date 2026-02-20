import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import employeeRoutes from "./routes/employee.js";
import authRoutes from "./routes/auth.js";
import payrollRoutes from "./routes/payroll.js"; 
import attendanceRouter from "./routes/attendance.js";
import leaveRouter from "./routes/leaveRequests.js";
import projectRoutes from "./routes/projects.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.use("/api/payroll", payrollRoutes);
app.use("/api/employee", employeeRoutes);
app.use("/api/attendance", attendanceRouter);
app.use("/api/leave-requests", leaveRouter);
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

