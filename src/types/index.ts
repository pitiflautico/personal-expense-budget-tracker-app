export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  categoryId: string;
  date: string; // ISO string
  note?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  monthlyBudget?: number;
  type: TransactionType;
}

export interface AppSettings {
  defaultCurrency: string;
  theme: 'light' | 'dark' | 'auto';
  notificationsEnabled: boolean;
  language: string;
}

export interface MonthlyStats {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  categoryBreakdown: {
    categoryId: string;
    categoryName: string;
    total: number;
    color: string;
  }[];
}

export interface DateRange {
  startDate: string;
  endDate: string;
}
