export const DEMO_USER = {
  id: "u_1",
  username: "Demo User",
  email: "user@fintrack.com",
  password: "User@123",
  role: "user"
};

export const DEMO_ADMIN = {
  id: "u_2",
  username: "System Admin",
  email: "admin@fintrack.com",
  password: "Admin@123",
  role: "admin"
};

export const CATEGORIES = {
  INCOME: ["Salary", "Freelance", "Investments", "Gifts", "Other Income"],
  EXPENSE: [
    "Food & Dining",
    "Groceries",
    "Rent & Housing",
    "Utilities",
    "Entertainment",
    "Shopping",
    "Travel & Transport",
    "Education",
    "Healthcare",
    "Other Expense"
  ]
};

// Generates transactions relative to the current month to keep the dashboard active
const getRelativeDate = (offsetDays) => {
  const date = new Date();
  date.setDate(date.getDate() - offsetDays);
  return date.toISOString().split("T")[0];
};

export const INITIAL_TRANSACTIONS = [
  // Current month transactions
  {
    id: "t_1",
    date: getRelativeDate(0), // Today
    type: "expense",
    category: "Food & Dining",
    amount: 32.50,
    description: "Lunch at Olive Garden"
  },
  {
    id: "t_2",
    date: getRelativeDate(1), // Yesterday
    type: "expense",
    category: "Groceries",
    amount: 145.20,
    description: "Weekly grocery run at Whole Foods"
  },
  {
    id: "t_3",
    date: getRelativeDate(3),
    type: "income",
    category: "Salary",
    amount: 3500.00,
    description: "Bi-weekly paycheck"
  },
  {
    id: "t_4",
    date: getRelativeDate(4),
    type: "expense",
    category: "Rent & Housing",
    amount: 1200.00,
    description: "Monthly apartment rent"
  },
  {
    id: "t_5",
    date: getRelativeDate(6),
    type: "expense",
    category: "Utilities",
    amount: 85.40,
    description: "Electric bill payment"
  },
  {
    id: "t_6",
    date: getRelativeDate(8),
    type: "expense",
    category: "Entertainment",
    amount: 59.99,
    description: "Concert tickets"
  },
  {
    id: "t_7",
    date: getRelativeDate(10),
    type: "expense",
    category: "Travel & Transport",
    amount: 45.00,
    description: "Gas station fill-up"
  },
  {
    id: "t_8",
    date: getRelativeDate(12),
    type: "expense",
    category: "Shopping",
    amount: 189.90,
    description: "New running shoes & gear"
  },
  {
    id: "t_9",
    date: getRelativeDate(15),
    type: "income",
    category: "Freelance",
    amount: 650.00,
    description: "Web development client payment"
  },
  {
    id: "t_10",
    date: getRelativeDate(16),
    type: "expense",
    category: "Food & Dining",
    amount: 82.00,
    description: "Dinner date with friends"
  },
  {
    id: "t_11",
    date: getRelativeDate(18),
    type: "expense",
    category: "Groceries",
    amount: 92.30,
    description: "Mid-month grocery top-up"
  },
  {
    id: "t_12",
    date: getRelativeDate(20),
    type: "income",
    category: "Salary",
    amount: 3500.00,
    description: "Bi-weekly paycheck"
  },
  {
    id: "t_13",
    date: getRelativeDate(22),
    type: "expense",
    category: "Healthcare",
    amount: 35.00,
    description: "Pharmacy prescription copay"
  },
  {
    id: "t_14",
    date: getRelativeDate(24),
    type: "expense",
    category: "Utilities",
    amount: 45.00,
    description: "Water bill payment"
  },
  {
    id: "t_15",
    date: getRelativeDate(26),
    type: "expense",
    category: "Food & Dining",
    amount: 112.50,
    description: "Weekend sushi bar"
  }
];

export const INITIAL_BUDGETS = {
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
