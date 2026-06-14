// models/Budget.js
import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  limits: {
    type: Map,
    of: Number,
    default: {},
  },
});

const Budget = mongoose.model("Budget", budgetSchema);
export default Budget;
