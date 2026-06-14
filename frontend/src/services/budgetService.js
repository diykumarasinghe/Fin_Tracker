// src/services/budgetService.js
import api from "./api";
import { USE_BACKEND_API } from "../config/apiConfig";
import { INITIAL_BUDGETS } from "../utils/mockData";

/**
 * Fetch budget limit mappings.
 */
export const getBudgets = async () => {
  if (USE_BACKEND_API) {
    const response = await api.get("/budgets");
    return response.data; // Expect: { success: true, budgets }
  } else {
    const saved = localStorage.getItem("fintrack_budgets");
    const budgets = saved ? JSON.parse(saved) : INITIAL_BUDGETS;
    return { success: true, budgets };
  }
};

/**
 * Update budget limit for a specific category.
 */
export const updateBudget = async (category, amount) => {
  const parsedAmount = Math.max(0, parseFloat(amount) || 0);

  if (USE_BACKEND_API) {
    const response = await api.put("/budgets", { category, amount: parsedAmount });
    return response.data; // Expect: { success: true, budgets }
  } else {
    const saved = localStorage.getItem("fintrack_budgets");
    const budgets = saved ? JSON.parse(saved) : INITIAL_BUDGETS;
    
    const updated = {
      ...budgets,
      [category]: parsedAmount
    };
    
    localStorage.setItem("fintrack_budgets", JSON.stringify(updated));
    return { success: true, budgets: updated };
  }
};
