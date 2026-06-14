// routes/userRoutes.js
import express from "express";
import { getUserProfile, updateUserProfile, getUsers, triggerUserReport, deleteUser } from "../controllers/userController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/profile", protect, getUserProfile);
router.put("/profile", protect, updateUserProfile);
router.post("/trigger-report", protect, triggerUserReport);
router.get("/", protect, admin, getUsers);
router.delete("/:id", protect, admin, deleteUser);

export default router;
