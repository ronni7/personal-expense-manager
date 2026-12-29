import { Category } from '../../categories/model/category.model';
import { Expense } from './expense.model';

export interface ExpenseWithCategory extends Expense {
  category: Category | null;
}
