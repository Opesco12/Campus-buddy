import {
  BookOpen,
  Coffee,
  Gift,
  Home,
  ShoppingBag,
  Smartphone,
  Utensils,
  Bus,
  Shirt,
  Dumbbell,
  Ticket,
  Scissors,
} from "lucide-react-native";
import { colors } from "./colors";

export type ExpenseCategory = {
  id: string;
  name: string;
  icon: any;
  color: string;
};

export const expenseCategories: ExpenseCategory[] = [
  {
    id: "food",
    name: "Food",
    icon: Utensils,
    color: colors.primary,
  },
  {
    id: "transport",
    name: "Transport",
    icon: Bus,
    color: colors.secondary,
  },
  {
    id: "data",
    name: "Data",
    icon: Smartphone,
    color: colors.accent,
  },
  {
    id: "handouts",
    name: "Handouts",
    icon: BookOpen,
    color: colors.danger,
  },
  {
    id: "personal",
    name: "Personal Items",
    icon: Shirt,
    color: colors.success,
  },
  {
    id: "entertainment",
    name: "Entertainment",
    icon: Ticket,
    color: colors.warning,
  },
  {
    id: "fitness",
    name: "Fitness",
    icon: Dumbbell,
    color: "#9C27B0",
  },
  {
    id: "gifts",
    name: "Gifts",
    icon: Gift,
    color: "#E91E63",
  },
  {
    id: "shopping",
    name: "Shopping",
    icon: ShoppingBag,
    color: "#FF9800",
  },
  {
    id: "haircut",
    name: "Haircut",
    icon: Scissors,
    color: "#795548",
  },
  {
    id: "other",
    name: "Other",
    icon: Home,
    color: colors.textLight,
  },
];

export const getCategoryById = (id: string): ExpenseCategory => {
  return (
    expenseCategories.find((category) => category.id === id) ||
    expenseCategories[expenseCategories.length - 1]
  );
};
