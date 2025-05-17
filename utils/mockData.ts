// import { Budget, Expense, Income, User } from "@/types";

// // Generate a random ID
// const generateId = () =>
//   Date.now().toString() + Math.floor(Math.random() * 1000);

// // Get a date X days ago
// const getDaysAgo = (days: number) => {
//   const date = new Date();
//   date.setDate(date.getDate() - days);
//   return date.toISOString();
// };

// // Mock User
// export const mockUser: User = {
//   name: "Emmanuel Oyeleke",
//   email: "test@example.com",
//   school: "University of Ilorin",
//   currency: "₦",
//   savingsGoalFrequency: "weekly",
//   savingsGoalAmount: 5000,
//   brokeAlertThreshold: 2000,
//   notificationsEnabled: true,
//   onboarded: true,
// };

// // Mock Expenses
// export const mockExpenses: Expense[] = [
//   {
//     id: generateId(),
//     amount: 1200,
//     categoryId: "food",
//     description: "Lunch at school cafeteria",
//     date: getDaysAgo(0), // Today
//     createdAt: getDaysAgo(0),
//   },
//   {
//     id: generateId(),
//     amount: 500,
//     categoryId: "transport",
//     description: "Bus fare to campus",
//     date: getDaysAgo(0), // Today
//     createdAt: getDaysAgo(0),
//   },
//   {
//     id: generateId(),
//     amount: 2000,
//     categoryId: "data",
//     description: "Monthly data plan",
//     date: getDaysAgo(1), // Yesterday
//     createdAt: getDaysAgo(1),
//   },
//   {
//     id: generateId(),
//     amount: 1500,
//     categoryId: "handouts",
//     description: "Engineering materials",
//     date: getDaysAgo(2),
//     createdAt: getDaysAgo(2),
//   },
//   {
//     id: generateId(),
//     amount: 3000,
//     categoryId: "personal",
//     description: "Toiletries",
//     date: getDaysAgo(3),
//     createdAt: getDaysAgo(3),
//   },
//   {
//     id: generateId(),
//     amount: 1000,
//     categoryId: "entertainment",
//     description: "Movie night",
//     date: getDaysAgo(4),
//     createdAt: getDaysAgo(4),
//   },
//   {
//     id: generateId(),
//     amount: 800,
//     categoryId: "food",
//     description: "Dinner with friends",
//     date: getDaysAgo(5),
//     createdAt: getDaysAgo(5),
//   },
//   {
//     id: generateId(),
//     amount: 1500,
//     categoryId: "haircut",
//     description: "Haircut at campus salon",
//     date: getDaysAgo(6),
//     createdAt: getDaysAgo(6),
//   },
//   {
//     id: generateId(),
//     amount: 2500,
//     categoryId: "shopping",
//     description: "New t-shirt",
//     date: getDaysAgo(8),
//     createdAt: getDaysAgo(8),
//   },
//   {
//     id: generateId(),
//     amount: 500,
//     categoryId: "transport",
//     description: "Uber to friend's place",
//     date: getDaysAgo(10),
//     createdAt: getDaysAgo(10),
//   },
// ];

// // Mock Budgets
// export const mockBudgets: Budget[] = [
//   {
//     id: generateId(),
//     categoryId: "food",
//     amount: 15000,
//     period: "monthly",
//     createdAt: getDaysAgo(30),
//   },
//   {
//     id: generateId(),
//     categoryId: "transport",
//     amount: 5000,
//     period: "monthly",
//     createdAt: getDaysAgo(30),
//   },
//   {
//     id: generateId(),
//     categoryId: "data",
//     amount: 3000,
//     period: "monthly",
//     createdAt: getDaysAgo(30),
//   },
//   {
//     id: generateId(),
//     categoryId: "entertainment",
//     amount: 2000,
//     period: "weekly",
//     createdAt: getDaysAgo(7),
//   },
// ];

// // Mock Incomes
// export const mockIncomes: Income[] = [
//   {
//     id: generateId(),
//     amount: 30000,
//     source: "Monthly Allowance",
//     description: "From parents",
//     date: getDaysAgo(15),
//     createdAt: getDaysAgo(15),
//   },
//   {
//     id: generateId(),
//     amount: 5000,
//     source: "Tutoring",
//     description: "Math tutoring for freshmen",
//     date: getDaysAgo(7),
//     createdAt: getDaysAgo(7),
//   },
//   {
//     id: generateId(),
//     amount: 2000,
//     source: "Gift",
//     description: "Birthday gift from aunt",
//     date: getDaysAgo(3),
//     createdAt: getDaysAgo(3),
//   },
// ];

// // Calculate initial wallet balance based on incomes and expenses
// export const calculateInitialBalance = (): number => {
//   const totalIncome = mockIncomes.reduce(
//     (sum, income) => sum + income.amount,
//     0
//   );
//   const totalExpenses = mockExpenses.reduce(
//     (sum, expense) => sum + expense.amount,
//     0
//   );
//   return totalIncome - totalExpenses;
// };

// // Calculate current savings
// export const mockSavingsGoal = {
//   current: 3500,
//   target: 5000,
// };

// // Initialize app with mock data
// export const initializeWithMockData = (
//   setUser: (user: User) => void,
//   addExpense: (expense: Omit<Expense, "id" | "createdAt">) => string,
//   addBudget: (budget: Omit<Budget, "id" | "createdAt">) => string,
//   addIncome: (income: Omit<Income, "id" | "createdAt">) => string,
//   updateBalance: (amount: number) => void,
//   updateSavingsGoal: (current: number, target: number) => void
// ) => {
//   // Set user
//   setUser(mockUser);

//   // Add expenses
//   mockExpenses.forEach((expense) => {
//     addExpense({
//       amount: expense.amount,
//       categoryId: expense.categoryId,
//       description: expense.description,
//       date: expense.date,
//     });
//   });

//   // Add budgets
//   mockBudgets.forEach((budget) => {
//     addBudget({
//       categoryId: budget.categoryId,
//       amount: budget.amount,
//       period: budget.period,
//     });
//   });

//   // Add incomes (without affecting balance since we'll set it directly)
//   mockIncomes.forEach((income) => {
//     addIncome({
//       amount: income.amount,
//       source: income.source,
//       description: income.description,
//       date: income.date,
//     });
//   });

//   // Set wallet balance
//   updateBalance(calculateInitialBalance());

//   // Set savings goal
//   updateSavingsGoal(mockSavingsGoal.current, mockSavingsGoal.target);
// };
