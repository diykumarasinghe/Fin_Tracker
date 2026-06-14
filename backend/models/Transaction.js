// models/Transaction.js
import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  date: {
    type: Date,
    required: true,
    default: Date.now,
  },
  type: {
    type: String,
    enum: ["income", "expense"],
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    trim: true,
    default: "",
    validate: {
      validator: function (v) {
        return /^[a-zA-Z0-9\s]*$/.test(v);
      },
      message: "Description cannot contain special characters.",
    },
  },
});

const Transaction = mongoose.model("Transaction", transactionSchema);
export default Transaction;
