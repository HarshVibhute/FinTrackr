export const starterTransactions = [
  { id: "d1", title: "Monthly salary", amount: 4200, type: "income", category: "Salary", date: "2026-12-01", note: "December salary" },
  { id: "d2", title: "Apartment rent", amount: 1150, type: "expense", category: "Housing", date: "2026-12-02", note: "" },
  { id: "d3", title: "Groceries", amount: 86.5, type: "expense", category: "Food", date: "2026-12-03", note: "Weekly shopping" },
  { id: "d4", title: "Freelance project", amount: 650, type: "income", category: "Freelance", date: "2026-12-04", note: "" },
  { id: "d5", title: "Movie night", amount: 32, type: "expense", category: "Entertainment", date: "2026-12-04", note: "" },
  { id: "d6", title: "Transport pass", amount: 58, type: "expense", category: "Transport", date: "2026-12-05", note: "" }
];

export const categories = {
  income: ["Salary", "Freelance", "Investments", "Business", "Other"],
  expense: ["Food", "Housing", "Transport", "Entertainment", "Education", "Health", "Shopping", "Travel", "Other"]
};