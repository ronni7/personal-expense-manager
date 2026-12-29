import { computed, inject } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withProps,
  withState,
} from '@ngrx/signals';
import { SortDirection } from '@angular/material/sort';

import { CategoriesStore } from '../../../categories/store/category.store';
import { ExpensesStore } from '../../store/expense.store';
import { ExpenseTableColumn, isExpenseTableColumn } from '../expenses-page/expense-table-columns';
import { CreateExpenseRequest } from '../../api/create-expense-request.model';
import {
  EMPTY_EXPENSE_FILTER_CRITERIA,
  ExpenseFilterCriteria,
} from '../../model/expense-filter.model';
import { filterExpenses } from '../../model/expense-filter.logic';

interface ExpensesPageState {
  sortColumn: ExpenseTableColumn;
  sortDirection: SortDirection;
  searchQuery: string;
  appliedFilters: ExpenseFilterCriteria;
}

const initialState: ExpensesPageState = {
  sortColumn: 'date',
  sortDirection: 'desc',
  searchQuery: '',
  appliedFilters: EMPTY_EXPENSE_FILTER_CRITERIA,
};

export const ExpensesPageStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),

  withProps(() => ({
    expensesStore: inject(ExpensesStore),
    categoriesStore: inject(CategoriesStore),
  })),

  withHooks({
    onInit({ expensesStore, categoriesStore }) {
      expensesStore.ensureLoaded();
      categoriesStore.ensureLoaded();
    },
  }),

  withComputed(({ expensesStore, categoriesStore }) => ({
    categories: computed(() => categoriesStore.categories()),

    expenses: computed(() => expensesStore.expenses()),

    expenseCount: computed(() => expensesStore.expenseCount()),

    isLoading: computed(() => expensesStore.loading() || categoriesStore.loading()),

    isCreating: computed(() => expensesStore.creating()),

    error: computed(() => expensesStore.error() ?? categoriesStore.error() ?? null),

    createError: computed(() => expensesStore.createError()),

    expensesWithCategory: computed(() =>
      expensesStore.expenses().map((expense) => ({
        ...expense,
        category:
          categoriesStore.categories().find((category) => category.id === expense.categoryId) ??
          null,
      })),
    ),
  })),
  withComputed((store) => ({
    filteredExpenses: computed(() => {
      let expenses = filterExpenses(store.expensesWithCategory(), store.appliedFilters());
      const query = store.searchQuery().trim().toLowerCase();

      if (query) {
        expenses = expenses.filter((expense) => {
          const description = expense.description.toLowerCase();
          const category = expense.category?.name.toLowerCase() ?? '';

          return description.includes(query) || category.includes(query);
        });
      }

      return expenses;
    }),
  })),
  withComputed((store) => ({
    sortedExpenses: computed(() => {
      const expenses = [...store.filteredExpenses()];
      const { sortColumn, sortDirection } = store;

      if (!sortDirection) {
        return expenses;
      }

      expenses.sort((a, b) => {
        let comparison = 0;

        switch (sortColumn()) {
          case 'date':
            comparison = a.date.localeCompare(b.date);
            break;

          case 'description':
            comparison = a.description.localeCompare(b.description);
            break;

          case 'category':
            comparison = (a.category?.name ?? '').localeCompare(b.category?.name ?? '');
            break;

          case 'amount':
            comparison = a.amountInMinorUnits - b.amountInMinorUnits;
            break;
        }

        return sortDirection() === 'asc' ? comparison : -comparison;
      });

      return expenses;
    }),
    activeFilterCount: computed(() => {
      const filters = store.appliedFilters();

      return [
        filters.dateFrom !== null,
        filters.dateTo !== null,
        filters.description.trim().length > 0,
        filters.categoryId !== null,
        filters.amountFrom !== null,
        filters.amountTo !== null,
      ].filter(Boolean).length;
    }),
  })),

  withMethods((store) => ({
    setSort(sort: { active: string; direction: SortDirection }) {
      if (!isExpenseTableColumn(sort.active)) {
        return;
      }

      patchState(store, {
        sortColumn: sort.active,
        sortDirection: sort.direction,
      });
    },

    setSearchQuery(searchQuery: string) {
      patchState(store, {
        searchQuery,
      });
    },
    addExpense(request: CreateExpenseRequest) {
      store.expensesStore.addExpense(request);
    },
    updateExpense(id: string, request: CreateExpenseRequest) {
      store.expensesStore.updateExpense({ id, request });
    },
    setFilters(filters: ExpenseFilterCriteria) {
      patchState(store, {
        appliedFilters: filters,
      });
    },

    clearFilters() {
      patchState(store, {
        appliedFilters: EMPTY_EXPENSE_FILTER_CRITERIA,
      });
    },
  })),
);
