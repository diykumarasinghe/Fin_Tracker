// controllers/transactionController.js
import Transaction from "../models/Transaction.js";

/**
 * Get all transactions.
 * Normal users see only their own, while Admins see all logs to compute system activity stats.
 */
export const getTransactions = async (req, res) => {
  try {
    let query = { userId: req.user._id };
    
    if (req.user.role === "admin") {
      query = {}; // Admin can view everything
    }

    const transactions = await Transaction.find(query).sort({ date: -1 });
    
    res.json({
      success: true,
      transactions: transactions.map((t) => ({
        id: t._id,
        date: t.date.toISOString().split("T")[0],
        type: t.type,
        category: t.category,
        amount: t.amount,
        description: t.description,
      })),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error retrieving transactions" });
  }
};

/**
 * Add a new transaction record.
 */
export const addTransaction = async (req, res) => {
  try {
    const { date, type, category, amount, description } = req.body;

    if (description) {
      const descriptionRegex = /^[a-zA-Z0-9\s]*$/;
      if (!descriptionRegex.test(description)) {
        return res.status(400).json({ success: false, message: "Description cannot contain special characters" });
      }
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      date: date || new Date(),
      type,
      category,
      amount: parseFloat(amount) || 0,
      description: description || "",
    });

    res.status(201).json({
      success: true,
      transaction: {
        id: transaction._id,
        date: transaction.date.toISOString().split("T")[0],
        type: transaction.type,
        category: transaction.category,
        amount: transaction.amount,
        description: transaction.description,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error creating transaction" });
  }
};

/**
 * Update a transaction.
 */
export const updateTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction record not found" });
    }

    // Verify ownership (except admin who can moderate if needed)
    if (transaction.userId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to modify this record" });
    }

    transaction.date = req.body.date || transaction.date;
    transaction.type = req.body.type || transaction.type;
    transaction.category = req.body.category || transaction.category;
    transaction.amount = req.body.amount !== undefined ? parseFloat(req.body.amount) : transaction.amount;
    
    if (req.body.description !== undefined) {
      const descriptionRegex = /^[a-zA-Z0-9\s]*$/;
      if (!descriptionRegex.test(req.body.description)) {
        return res.status(400).json({ success: false, message: "Description cannot contain special characters" });
      }
      transaction.description = req.body.description;
    }

    const updated = await transaction.save();

    res.json({
      success: true,
      transaction: {
        id: updated._id,
        date: updated.date.toISOString().split("T")[0],
        type: updated.type,
        category: updated.category,
        amount: updated.amount,
        description: updated.description,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error updating transaction" });
  }
};

/**
 * Delete a transaction.
 */
export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction record not found" });
    }

    // Verify ownership
    if (transaction.userId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to delete this record" });
    }

    await transaction.deleteOne();
    res.json({ success: true, message: "Transaction deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error deleting transaction" });
  }
};
