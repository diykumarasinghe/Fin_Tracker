/* eslint-disable react-hooks/set-state-in-effect, react-refresh/only-export-components */
// src/context/FinTrackContext.jsx
import { createContext, useState, useEffect, useContext } from "react";
import { INITIAL_TRANSACTIONS, INITIAL_BUDGETS } from "../utils/mockData";
import { USE_BACKEND_API } from "../config/apiConfig";
import * as authService from "../services/authService";
import * as userService from "../services/userService";
import * as transactionService from "../services/transactionService";
import * as budgetService from "../services/budgetService";

const FinTrackContext = createContext();

export const FinTrackProvider = ({ children }) => {
  // 1. Initialize Users Database (Self-healing to guarantee admin account exists)
  const [users, setUsers] = useState(() => {
    authService.initializeUsers();
    const saved = localStorage.getItem("fintrack_users");
    return saved ? JSON.parse(saved) : [];
  });

  // 2. Active Session state
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("fintrack_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("fintrack_token") || null;
  });

  // 3. Audit Logging state
  const [auditLogs, setAuditLogs] = useState(() => {
    const saved = localStorage.getItem("fintrack_audit_logs");
    if (saved) return JSON.parse(saved);
    const initial = [
      {
        id: "log_init",
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        user: "System",
        action: "Database Initialized",
        details: "Loaded mock transactions, categories, and budgets."
      }
    ];
    localStorage.setItem("fintrack_audit_logs", JSON.stringify(initial));
    return initial;
  });

  // 4. Transactions & Budgets State
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("fintrack_transactions");
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [budgets, setBudgets] = useState(() => {
    const saved = localStorage.getItem("fintrack_budgets");
    return saved ? JSON.parse(saved) : INITIAL_BUDGETS;
  });

  const [alerts, setAlerts] = useState([]);

  // 5. Asynchronously synchronize states from backend when app loads (if backend is active)
  useEffect(() => {
    const loadData = async () => {
      try {
        if (USE_BACKEND_API) {
          const storedToken = localStorage.getItem("fintrack_token");
          if (!storedToken) {
            return; // Skip syncing if no token exists (user is not logged in)
          }

          const profileRes = await userService.getProfile();
          if (profileRes.success && profileRes.user) {
            setUser(profileRes.user);
            setToken(storedToken);
          }

          const txRes = await transactionService.getTransactions();
          if (txRes.success) {
            setTransactions(txRes.transactions);
          }

          const budgetRes = await budgetService.getBudgets();
          if (budgetRes.success) {
            setBudgets(budgetRes.budgets);
          }

          const usersRes = await userService.getUsers();
          if (usersRes.success) {
            setUsers(usersRes.users);
          }
        }
      } catch (err) {
        console.error("Error synchronizing backend data:", err);
      }
    };

    loadData();
  }, []);

  // 6. Update localStorage when states change
  useEffect(() => {
    if (!USE_BACKEND_API) {
      localStorage.setItem("fintrack_transactions", JSON.stringify(transactions));
    }
  }, [transactions]);

  useEffect(() => {
    if (!USE_BACKEND_API) {
      localStorage.setItem("fintrack_budgets", JSON.stringify(budgets));
    }
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem("fintrack_audit_logs", JSON.stringify(auditLogs));
  }, [auditLogs]);

  // 7. Audit logger helper
  const addAuditLog = (userEmail, action, details) => {
    const log = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: userEmail || "Guest User",
      action,
      details
    };
    setAuditLogs((prev) => [log, ...prev]);
  };

  // 8. Dynamic Budget Check System
  useEffect(() => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    const monthlyExpenses = transactions.filter((t) => {
      if (t.type !== "expense") return false;
      const d = new Date(t.date);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
    });

    const categoryTotals = {};
    monthlyExpenses.forEach((t) => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + parseFloat(t.amount);
    });

    const newAlerts = [];
    Object.keys(budgets).forEach((category) => {
      const spent = categoryTotals[category] || 0;
      const limit = budgets[category];
      if (limit > 0) {
        const ratio = spent / limit;
        if (ratio >= 1.0) {
          newAlerts.push({
            id: `alert_limit_${category}`,
            category,
            type: "danger",
            title: "Budget Exceeded!",
            message: `You've spent Rs. ${spent.toFixed(2)} of your Rs. ${limit.toFixed(2)} budget for ${category}. (Exceeded by Rs. ${(spent - limit).toFixed(2)})`,
            ratio,
            spent,
            limit
          });
        } else if (ratio >= 0.8) {
          newAlerts.push({
            id: `alert_warning_${category}`,
            category,
            type: "warning",
            title: "Budget Warning",
            message: `You've spent ${Math.round(ratio * 100)}% of your monthly budget for ${category}. (Spent: Rs. ${spent.toFixed(2)} / Rs. ${limit.toFixed(2)})`,
            ratio,
            spent,
            limit
          });
        }
      }
    });

    setAlerts(newAlerts);
  }, [transactions, budgets]);

  // 9. Auth Actions
  const registerUser = async (username, email, password) => {
    const res = await authService.register(username, email, password);
    if (res.success) {
      if (!USE_BACKEND_API) {
        const usersRes = await userService.getUsers();
        if (usersRes.success) {
          setUsers(usersRes.users);
        }
      }
      addAuditLog(email.toLowerCase().trim(), "Account Registered", `New user profile created for ${username}`);
    }
    return res;
  };

  const loginUser = async (email, password) => {
    const res = await authService.login(email, password);
    if (res.success) {
      setUser(res.user);
      setToken(res.token);
      addAuditLog(email.toLowerCase().trim(), "Sign In Success", `Logged in with role: ${res.user.role}`);

      // Sync user specific data upon successful log in if backend is active
      if (USE_BACKEND_API) {
        const txRes = await transactionService.getTransactions();
        if (txRes.success) setTransactions(txRes.transactions);
        
        const budgetRes = await budgetService.getBudgets();
        if (budgetRes.success) setBudgets(budgetRes.budgets);

        const usersRes = await userService.getUsers();
        if (usersRes.success) setUsers(usersRes.users);
      }
    }
    return res;
  };

  const logoutUser = async () => {
    if (user) {
      addAuditLog(user.email, "Sign Out", "Session ended by user");
    }
    await authService.logout();
    setUser(null);
    setToken(null);
  };

  // 10. Transaction Actions
  const addTransaction = async (t) => {
    const res = await transactionService.addTransaction(t);
    if (res.success) {
      setTransactions((prev) => [res.transaction, ...prev]);
      addAuditLog(
        user?.email,
        "Log Transaction",
        `Added ${t.type} (${t.category}): Rs. ${parseFloat(t.amount).toFixed(2)}`
      );
    }
    return res;
  };

  const editTransaction = async (id, updatedT) => {
    const res = await transactionService.updateTransaction(id, updatedT);
    if (res.success) {
      setTransactions((prev) =>
        prev.map((t) => (t.id === id ? res.transaction : t))
      );
      addAuditLog(
        user?.email,
        "Edit Transaction",
        `Modified record ${id}: Rs. ${parseFloat(updatedT.amount).toFixed(2)}`
      );
    }
    return res;
  };

  const deleteTransaction = async (id) => {
    const res = await transactionService.deleteTransaction(id);
    if (res.success) {
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      addAuditLog(user?.email, "Delete Transaction", `Removed transaction record: ${id}`);
    }
  };

  // 11. Budget Actions
  const updateBudget = async (category, amount) => {
    const res = await budgetService.updateBudget(category, amount);
    if (res.success) {
      setBudgets(res.budgets);
      addAuditLog(
        user?.email,
        "Update Budget Limit",
        `Adjusted budget for ${category} to Rs. ${parseFloat(amount).toFixed(2)}`
      );
    }
  };

  // 12. User Profile actions
  const updateProfile = async (profileData) => {
    const res = await userService.updateProfile(profileData);
    if (res.success) {
      setUser(res.user);
      if (!USE_BACKEND_API) {
        const usersRes = await userService.getUsers();
        if (usersRes.success) {
          setUsers(usersRes.users);
        }
      }
      addAuditLog(
        res.user.email,
        "Update Profile",
        `Updated personal profile details`
      );
    }
    return res;
  };

  const deleteUser = async (id) => {
    const targetUser = users.find((u) => u.id === id);
    const targetName = targetUser ? targetUser.username : `ID: ${id}`;
    const res = await userService.deleteUser(id);
    if (res.success) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      addAuditLog(
        user?.email,
        "Delete User Account",
        `Deleted user account for ${targetName}`
      );
    }
    return res;
  };

  const resetAllData = async () => {
    if (USE_BACKEND_API) {
      // Backend specific resets (would go here)
      // For now, reload from backend
      const txRes = await transactionService.getTransactions();
      if (txRes.success) setTransactions(txRes.transactions);
      const budgetRes = await budgetService.getBudgets();
      if (budgetRes.success) setBudgets(budgetRes.budgets);
    } else {
      localStorage.setItem("fintrack_transactions", JSON.stringify(INITIAL_TRANSACTIONS));
      localStorage.setItem("fintrack_budgets", JSON.stringify(INITIAL_BUDGETS));
      setTransactions(INITIAL_TRANSACTIONS);
      setBudgets(INITIAL_BUDGETS);
    }
    
    addAuditLog(user?.email, "Reset Database", "Restored standard default transactions and budgets.");
  };

  return (
    <FinTrackContext.Provider
      value={{
        user,
        users,
        token,
        transactions,
        budgets,
        alerts,
        auditLogs,
        registerUser,
        loginUser,
        logoutUser,
        addTransaction,
        editTransaction,
        deleteTransaction,
        updateBudget,
        updateProfile,
        deleteUser,
        resetAllData
      }}
    >
      {children}
    </FinTrackContext.Provider>
  );
};

export const useFinTrack = () => {
  const context = useContext(FinTrackContext);
  if (!context) {
    throw new Error("useFinTrack must be used within a FinTrackProvider");
  }
  return context;
};
