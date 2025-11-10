import { Category } from '../types';
import storage from './storage';

const DEFAULT_CATEGORIES: Category[] = [
  // Expense categories
  { id: '1', name: 'Food & Dining', color: '#FF6B6B', icon: '🍔', type: 'expense', monthlyBudget: 500 },
  { id: '2', name: 'Transportation', color: '#4ECDC4', icon: '🚗', type: 'expense', monthlyBudget: 300 },
  { id: '3', name: 'Shopping', color: '#FFE66D', icon: '🛍️', type: 'expense', monthlyBudget: 400 },
  { id: '4', name: 'Entertainment', color: '#95E1D3', icon: '🎬', type: 'expense', monthlyBudget: 200 },
  { id: '5', name: 'Bills & Utilities', color: '#F38181', icon: '💡', type: 'expense', monthlyBudget: 600 },
  { id: '6', name: 'Healthcare', color: '#AA96DA', icon: '🏥', type: 'expense', monthlyBudget: 200 },
  { id: '7', name: 'Education', color: '#FCBAD3', icon: '📚', type: 'expense', monthlyBudget: 300 },
  { id: '8', name: 'Other Expenses', color: '#A8D8EA', icon: '📦', type: 'expense' },
  // Income categories
  { id: '9', name: 'Salary', color: '#6BCF7F', icon: '💰', type: 'income' },
  { id: '10', name: 'Freelance', color: '#4CAF50', icon: '💼', type: 'income' },
  { id: '11', name: 'Investments', color: '#8BC34A', icon: '📈', type: 'income' },
  { id: '12', name: 'Other Income', color: '#CDDC39', icon: '💵', type: 'income' },
];

class CategoryManager {
  async initializeCategories(): Promise<void> {
    const categories = await storage.getCategories() as Category[];
    if (!categories || categories.length === 0) {
      await storage.setCategories(DEFAULT_CATEGORIES);
    }
  }

  async getAllCategories(): Promise<Category[]> {
    const categories = await storage.getCategories() as Category[];
    return (categories && categories.length > 0) ? categories : DEFAULT_CATEGORIES;
  }

  async getCategoriesByType(type: 'income' | 'expense'): Promise<Category[]> {
    const categories = await this.getAllCategories();
    return categories.filter(cat => cat.type === type);
  }

  async getCategoryById(id: string): Promise<Category | undefined> {
    const categories = await this.getAllCategories();
    return categories.find(cat => cat.id === id);
  }

  async createCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const categories = await this.getAllCategories();
    const newCategory: Category = {
      ...category,
      id: Date.now().toString(),
    };
    categories.push(newCategory);
    await storage.setCategories(categories);
    return newCategory;
  }

  async updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
    const categories = await this.getAllCategories();
    const index = categories.findIndex(cat => cat.id === id);

    if (index === -1) return null;

    categories[index] = { ...categories[index], ...updates };
    await storage.setCategories(categories);
    return categories[index];
  }

  async deleteCategory(id: string): Promise<boolean> {
    const categories = await this.getAllCategories();
    const filteredCategories = categories.filter(cat => cat.id !== id);

    if (filteredCategories.length === categories.length) return false;

    await storage.setCategories(filteredCategories);
    return true;
  }

  async getCategoryBudgetStatus(categoryId: string, month: number, year: number): Promise<{
    budget?: number;
    spent: number;
    remaining: number;
    percentage: number;
  }> {
    const category = await this.getCategoryById(categoryId);
    if (!category || !category.monthlyBudget) {
      return { spent: 0, remaining: 0, percentage: 0 };
    }

    // This would need to calculate actual spent amount from transactions
    // For now, returning structure
    return {
      budget: category.monthlyBudget,
      spent: 0,
      remaining: category.monthlyBudget,
      percentage: 0,
    };
  }
}

export default new CategoryManager();
