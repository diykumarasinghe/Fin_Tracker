// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import { startReportCronJobs } from "./services/emailReportService.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

// Load environment variables
dotenv.config();

const app = express();

// Middlewares
app.use(express.json());
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5174"] }));

// Register routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/reports", reportRoutes);

const PORT = process.env.PORT || 5000;

// Seed initial database accounts
const seedAccounts = async () => {
  try {
    const adminExists = await User.findOne({ email: "admin@fintrack.com" });
    if (!adminExists) {
      await User.create({
        username: "System Admin",
        email: "admin@fintrack.com",
        password: "Admin@123",
        role: "admin",
      });
      console.log("Admin account seeded successfully.");
    }

    const userExists = await User.findOne({ email: "user@fintrack.com" });
    if (!userExists) {
      await User.create({
        username: "Demo User",
        email: "user@fintrack.com",
        password: "User@123",
        role: "user",
      });
      console.log("Demo user account seeded successfully.");
    }
  } catch (error) {
    console.error(`Error seeding accounts: ${error.message}`);
  }
};

// Start DB connection and Express server
const startServer = async () => {
  try {
    await connectDB();
    await seedAccounts();
    startReportCronJobs();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Fatal server error: ${error.message}`);
    process.exit(1);
  }
};

startServer();
// Trigger restart
