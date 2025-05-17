import { ExpenseCategory } from "@/constants/categories";

export type User = {
  name: string;
  email: string;
  school: string;
  currency: string;
  savingsGoalFrequency: "daily" | "weekly" | "monthly";
  savingsGoalAmount: number;
  brokeAlertThreshold: number;
  notificationsEnabled: boolean;
  onboarded: boolean;
};

export type Expense = {
  id: string;
  amount: number;
  categoryId: string;
  description: string;
  date: string; // ISO string
  createdAt: string; // ISO string
};

export type Budget = {
  id: string;
  categoryId: string;
  amount: number;
  period: "weekly" | "monthly";
  createdAt: string; // ISO string
};

export type Income = {
  id: string;
  amount: number;
  source: string;
  description: string;
  date: string; // ISO string
  createdAt: string; // ISO string
};

export type WalletTransaction = {
  id: string;
  type: "expense" | "income" | "adjustment";
  amount: number;
  description: string;
  date: string; // ISO string
  relatedId?: string; // ID of related expense or income
};

export type DateRange = {
  startDate: string; // ISO string
  endDate: string; // ISO string
};

export type TimeFrame = "day" | "week" | "month" | "year" | "custom";

export type ChartData = {
  labels: string[];
  datasets: {
    data: number[];
    colors: string[];
  };
};
