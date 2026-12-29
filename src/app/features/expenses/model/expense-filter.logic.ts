import { ExpenseFilterCriteria } from './expense-filter.model';
import { ExpenseWithCategory } from './expense-with-category.model';

export function filterExpenses(
  expenses: readonly ExpenseWithCategory[],
  criteria: ExpenseFilterCriteria,
): ExpenseWithCategory[] {
  const description = criteria.description.trim().toLowerCase();

  return expenses.filter((expense) => {
    if (criteria.dateFrom && expense.date < criteria.dateFrom) {
      return false;
    }

    if (criteria.dateTo && expense.date > criteria.dateTo) {
      return false;
    }

    if (description && !expense.description.toLowerCase().includes(description)) {
      return false;
    }

    if (criteria.categoryId && expense.categoryId !== criteria.categoryId) {
      return false;
    }

    const amount = expense.amountInMinorUnits / 100;

    if (criteria.amountFrom !== null && amount < criteria.amountFrom) {
      return false;
    }

    if (criteria.amountTo !== null && amount > criteria.amountTo) {
      return false;
    }

    return true;
  });
}
