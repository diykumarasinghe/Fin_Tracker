// routes/budgetRoutes.js
import express from "express";
import { getBudgets, updateBudget } from "../controllers/budgetController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getBudgets);
router.put("/", protect, updateBudget);

export default router;
