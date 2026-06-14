// src/services/transactionService.js
import api from "./api";
import { USE_BACKEND_API } from "../config/apiConfig";
import { INITIAL_TRANSACTIONS } from "../utils/mockData";

/**
 * Fetch all transaction records.
 */
export const getTransactions = async () => {
  if (USE_BACKEND_API) {
    const response = await api.get("/transactions");
    return response.data; // Expect: { success: true, transactions }
  } else {
    const saved = localStorage.getItem("fintrack_transactions");
    const transactions = saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    return { success: true, transactions };
  }
};

/**
 * Add a new transaction record.
 */
export const addTransaction = async (t) => {
  if (USE_BACKEND_API) {
    const response = await api.post("/transactions", t);
    return response.data; // Expect: { success: true, transaction }
  } else {
    const saved = localStorage.getItem("fintrack_transactions");
    const transactions = saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    
    const newTx = {
      id: `t_${Date.now()}`,
      date: t.date || new Date().toISOString().split("T")[0],
      type: t.type,
      category: t.category,
      amount: parseFloat(t.amount) || 0,
      description: t.description || ""
    };
    
    const updated = [newTx, ...transactions];
    localStorage.setItem("fintrack_transactions", JSON.stringify(updated));
    return { success: true, transaction: newTx };
  }
};

/**
 * Update an existing transaction record.
 */
export const updateTransaction = async (id, updatedT) => {
  if (USE_BACKEND_API) {
    const response = await api.put(`/transactions/${id}`, updatedT);
    return response.data; // Expect: { success: true, transaction }
  } else {
    const saved = localStorage.getItem("fintrack_transactions");
    const transactions = saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    
    let updatedTx = null;
    const updated = transactions.map((t) => {
      if (t.id === id) {
        updatedTx = {
          ...t,
          date: updatedT.date,
          type: updatedT.type,
          category: updatedT.category,
          amount: parseFloat(updatedT.amount) || 0,
          description: updatedT.description
        };
        return updatedTx;
      }
      return t;
    });

    localStorage.setItem("fintrack_transactions", JSON.stringify(updated));
    return { success: true, transaction: updatedTx };
  }
};

/**
 * Delete a transaction record by ID.
 */
export const deleteTransaction = async (id) => {
  if (USE_BACKEND_API) {
    const response = await api.delete(`/transactions/${id}`);
    return response.data; // Expect: { success: true }
  } else {
    const saved = localStorage.getItem("fintrack_transactions");
    const transactions = saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    
    const updated = transactions.filter((t) => t.id !== id);
    localStorage.setItem("fintrack_transactions", JSON.stringify(updated));
    return { success: true };
  }
};
