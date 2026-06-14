// src/utils/migrationHelper.js

/**
 * Reads existing localStorage data (users, transactions, budgets)
 * and formats them into a clean, backend-friendly structure.
 */
export const getMigrationData = () => {
  const usersRaw = localStorage.getItem("fintrack_users");
  const transactionsRaw = localStorage.getItem("fintrack_transactions");
  const budgetsRaw = localStorage.getItem("fintrack_budgets");

  const users = usersRaw ? JSON.parse(usersRaw) : [];
  const transactions = transactionsRaw ? JSON.parse(transactionsRaw) : [];
  const budgets = budgetsRaw ? JSON.parse(budgetsRaw) : {};

  // Formats users for database serialization
  const formattedUsers = users.map((u) => ({
    username: u.username ? u.username.trim() : "Unnamed User",
    email: u.email ? u.email.toLowerCase().trim() : "",
    password: u.password, // Plain text passwords to be hashed by the backend
    role: u.role || "user"
  }));

  // Formats transactions for database serialization
  const formattedTransactions = transactions.map((t) => ({
    date: t.date ? new Date(t.date).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
    type: t.type === "income" ? "income" : "expense",
    category: t.category || "Other Expense",
    amount: parseFloat(t.amount) || 0,
    description: t.description ? t.description.trim() : ""
  }));

  // Transforms budgets object { [category]: limit } into schema array [{ category, amount }]
  const formattedBudgets = Object.keys(budgets).map((category) => ({
    category,
    amount: parseFloat(budgets[category]) || 0
  }));

  return {
    users: formattedUsers,
    transactions: formattedTransactions,
    budgets: formattedBudgets
  };
};

/**
 * Returns migration data formatted as a pretty JSON string.
 */
export const exportMigrationJSON = () => {
  const data = getMigrationData();
  return JSON.stringify(data, null, 2);
};
