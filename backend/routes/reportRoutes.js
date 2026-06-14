// routes/reportRoutes.js
import express from "express";
import { triggerWeeklyReport, triggerMonthlyReport } from "../controllers/reportController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/trigger-weekly", protect, triggerWeeklyReport);
router.post("/trigger-monthly", protect, triggerMonthlyReport);

export default router;
