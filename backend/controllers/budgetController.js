// controllers/budgetController.js
import Budget from "../models/Budget.js";

const INITIAL_BUDGETS = {
  "Food & Dining": 300,
  "Groceries": 350,
  "Rent & Housing": 1200,
  "Utilities": 200,
  "Entertainment": 150,
  "Shopping": 250,
  "Travel & Transport": 150,
  "Education": 100,
  "Healthcare": 100,
  "Other Expense": 100
};

/**
 * Get budgets for active user.
 */
export const getBudgets = async (req, res) => {
  try {
    let budget = await Budget.findOne({ userId: req.user._id });

    if (!budget) {
      // Seed initial budgets for new user
      budget = await Budget.create({
        userId: req.user._id,
        limits: INITIAL_BUDGETS
      });
    }

    res.json({
      success: true,
      budgets: Object.fromEntries(budget.limits)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error retrieving budgets" });
  }
};

/**
 * Update budget limit for a category.
 */
export const updateBudget = async (req, res) => {
  try {
    const { category, amount } = req.body;
    const parsedAmount = Math.max(0, parseFloat(amount) || 0);

    let budget = await Budget.findOne({ userId: req.user._id });

    if (!budget) {
      budget = new Budget({
        userId: req.user._id,
        limits: INITIAL_BUDGETS
      });
    }

    // Set category limit in Mongoose Map
    budget.limits.set(category, parsedAmount);
    await budget.save();

    res.json({
      success: true,
      budgets: Object.fromEntries(budget.limits)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error updating budget" });
  }
};
