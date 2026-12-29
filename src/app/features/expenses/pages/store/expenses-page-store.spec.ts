import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExpensesPageStore } from './expenses-page-store';
import { expect, test, vi } from 'vitest';
import { ExpensesStore } from '../../store/expense.store';
import { Expense } from '../../model/expense.model';
import { signal } from '@angular/core';
import { ExpensesPage } from '../expenses-page/expenses-page';
import { By } from '@angular/platform-browser';
import { Category } from '../../../categories/model/category.model';
import { CategoriesStore } from '../../../categories/store/category.store';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { EXPENSE_TABLE_COLUMNS } from '../expenses-page/expense-table-columns';

const categoriesStoreMock = {
  categories: signal<Category[]>([]),
  loading: signal<boolean>(false),
  error: signal<string | null>(null),
  loadCategories: vi.fn(),
  ensureLoaded: vi.fn(),
};
const expensesStoreMock = {
  expenses: signal<Expense[]>([]),
  loading: signal<boolean>(false),
  error: signal<string | null>(null),
  createError: signal<string | null>(null),
  creating: signal<boolean>(false),
  expenseTotal: signal(0),
  incomeTotal: signal(0),
  expenseCount: signal(0),
  balance: signal(0),
  totalExpensesAmountInMinorUnits: signal(0),
  loadExpenses: vi.fn(),
  ensureLoaded: vi.fn(),
};

const expenses: Expense[] = [
  {
    id: '1',
    categoryId: 'food',
    description: 'Groceries',
    amountInMinorUnits: 4500,
    date: '2026-08-10',
    currency: 'PLN',
    createdAt: '2026-08-10T18:30:00Z',
    updatedAt: '2026-08-10T18:30:00Z',
  },
  {
    id: '2',
    categoryId: 'bills',
    description: 'Electricity',
    amountInMinorUnits: 12000,
    date: '2026-08-09',
    currency: 'PLN',
    createdAt: '2026-08-12T18:30:00Z',
    updatedAt: '2026-08-10T18:30:00Z',
  },
];

const expensesSortingMock: Expense[] = [
  {
    id: '1',
    categoryId: 'food',
    description: 'Groceries',
    amountInMinorUnits: 4500,
    date: '2026-08-10',
    currency: 'PLN',
    createdAt: '2026-08-10T18:30:00Z',
    updatedAt: '2026-08-10T18:30:00Z',
  },
  {
    id: '2',
    categoryId: 'bills',
    description: 'Electricity',
    amountInMinorUnits: 12000,
    date: '2026-08-09',
    currency: 'PLN',
    createdAt: '2026-08-12T18:30:00Z',
    updatedAt: '2026-08-10T18:30:00Z',
  },
  {
    id: '3',
    categoryId: 'food',
    description: 'Groceries',
    amountInMinorUnits: 4200,
    date: '2026-08-19',
    currency: 'PLN',
    createdAt: '2026-08-19T22:30:00Z',
    updatedAt: '2026-08-19T22:30:00Z',
  },
];

describe('ExpensesPageStore', () => {
  beforeEach(() => {
    expensesStoreMock.expenses.set([]);
    expensesStoreMock.loadExpenses.mockReset();
    expensesStoreMock.loading.set(false);
    expensesStoreMock.error.set(null);
    categoriesStoreMock.categories.set([]);
    categoriesStoreMock.loading.set(false);
    categoriesStoreMock.error.set(null);
    categoriesStoreMock.loadCategories.mockReset();
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        ExpensesPageStore,
        {
          provide: ExpensesStore,
          useValue: expensesStoreMock,
        },
        {
          provide: CategoriesStore,
          useValue: categoriesStoreMock,
        },
      ],
    });
  });

  test('test', () => {
    const first = TestBed.inject(CategoriesStore);
    const second = TestBed.inject(CategoriesStore);

    expect(first).toBe(second);
  });

  test('should expose expenses from ExpensesStore', () => {
    expensesStoreMock.expenses.set(expenses);

    const store = TestBed.inject(ExpensesPageStore);

    expect(store.expenses()).toEqual(expenses);
  });
  test('should react to changes in ExpensesStore expenses', () => {
    const store = TestBed.inject(ExpensesPageStore);

    expect(store.expenses()).toEqual([]);

    expensesStoreMock.expenses.set(expenses);

    expect(store.expenses()).toEqual(expenses);
  });
  test('should expose loading state from ExpensesStore', () => {
    const store = TestBed.inject(ExpensesPageStore);

    expect(store.isLoading()).toBe(false);

    expensesStoreMock.loading.set(true);

    expect(store.isLoading()).toBe(true);
  });
  test('should expose error from ExpensesStore', () => {
    const store = TestBed.inject(ExpensesPageStore);

    expect(store.error()).toBeNull();

    expensesStoreMock.error.set('Failed to load expenses.');

    expect(store.error()).toBe('Failed to load expenses.');
  });

  test('should expose error from CategoriesStore', () => {
    const store = TestBed.inject(ExpensesPageStore);

    categoriesStoreMock.error.set('Failed to load categories.');

    expect(store.error()).toBe('Failed to load categories.');
  });

  test('should combine expenses with their categories', () => {
    const categories: Category[] = [
      {
        id: 'food',
        name: 'Food',
      },
      {
        id: 'bills',
        name: 'Bills',
      },
    ];

    expensesStoreMock.expenses.set(expenses);
    categoriesStoreMock.categories.set(categories);

    const store = TestBed.inject(ExpensesPageStore);

    expect(store.expensesWithCategory()).toEqual([
      {
        ...expenses[0],
        category: categories[0],
      },
      {
        ...expenses[1],
        category: categories[1],
      },
    ]);
  });
  test('should set category to null when expense category does not exist', () => {
    const expense: Expense = {
      id: '1',
      categoryId: 'unknown',
      description: 'Something',
      amountInMinorUnits: 1_000,
      date: '2026-08-10',
      currency: 'PLN',
      createdAt: '2026-08-10T18:30:00Z',
      updatedAt: '2026-08-10T18:30:00Z',
    };

    expensesStoreMock.expenses.set([expense]);
    categoriesStoreMock.categories.set([]);

    const store = TestBed.inject(ExpensesPageStore);

    expect(store.expensesWithCategory()).toEqual([
      {
        ...expense,
        category: null,
      },
    ]);
  });
  test('should update expense category when categories change', () => {
    const expense: Expense = {
      id: '1',
      categoryId: 'food',
      description: 'Groceries',
      amountInMinorUnits: 4_500,
      date: '2026-08-10',
      currency: 'PLN',
      createdAt: '2026-08-10T18:30:00Z',
      updatedAt: '2026-08-10T18:30:00Z',
    };

    expensesStoreMock.expenses.set([expense]);

    const store = TestBed.inject(ExpensesPageStore);

    expect(store.expensesWithCategory()).toEqual([
      {
        ...expense,
        category: null,
      },
    ]);

    categoriesStoreMock.categories.set([
      {
        id: 'food',
        name: 'Food',
      },
    ]);

    expect(store.expensesWithCategory()).toEqual([
      {
        ...expense,
        category: {
          id: 'food',
          name: 'Food',
        },
      },
    ]);
  });
  test('should sort expenses by date descending by default', () => {
    expensesStoreMock.expenses.set(expenses);

    const store = TestBed.inject(ExpensesPageStore);

    expect(store.sortedExpenses().map((expense) => expense.id)).toEqual(['1', '2']);
  });
  test('should sort expenses by date ascending', () => {
    expensesStoreMock.expenses.set(expenses);

    const store = TestBed.inject(ExpensesPageStore);

    store.setSort({
      active: 'date',
      direction: 'asc',
    });

    expect(store.sortedExpenses().map((expense) => expense.id)).toEqual(['2', '1']);
  });
  test('should sort expenses by amount descending', () => {
    expensesStoreMock.expenses.set(expenses);

    const store = TestBed.inject(ExpensesPageStore);

    store.setSort({
      active: 'amount',
      direction: 'desc',
    });

    expect(store.sortedExpenses().map((expense) => expense.id)).toEqual(['2', '1']);
  });
  test('should preserve original order when sorting is cleared', () => {
    expensesStoreMock.expenses.set(expenses);

    const store = TestBed.inject(ExpensesPageStore);

    store.setSort({
      active: 'date',
      direction: '',
    });

    expect(store.sortedExpenses().map((expense) => expense.id)).toEqual(['1', '2']);
  });
  test('should ignore unsupported sort column', () => {
    expensesStoreMock.expenses.set(expenses);

    const store = TestBed.inject(ExpensesPageStore);

    store.setSort({
      active: 'unsupported',
      direction: 'asc',
    });

    expect(store.sortedExpenses().map((expense) => expense.id)).toEqual(['1', '2']);
  });
  test('should return all expenses when search query is empty', () => {
    expensesStoreMock.expenses.set(expenses);

    const store = TestBed.inject(ExpensesPageStore);

    expect(store.filteredExpenses().length).toBe(expenses.length);
  });
  test('should filter expenses by description', () => {
    expensesStoreMock.expenses.set(expenses);

    const store = TestBed.inject(ExpensesPageStore);

    store.setSearchQuery('groceries');

    expect(store.filteredExpenses().length).toBe(1);
    expect(store.filteredExpenses()[0].id).toBe('1');
  });
  test('should filter expenses by category name', () => {
    expensesStoreMock.expenses.set(expenses);

    categoriesStoreMock.categories.set([
      {
        id: 'food',
        name: 'Food',
      },
      {
        id: 'bills',
        name: 'Bills',
      },
    ]);

    const store = TestBed.inject(ExpensesPageStore);

    store.setSearchQuery('food');

    expect(store.filteredExpenses().length).toBe(1);
    expect(store.filteredExpenses()[0].id).toBe('1');
  });
  test('should filter expenses case-insensitively', () => {
    expensesStoreMock.expenses.set(expenses);

    const store = TestBed.inject(ExpensesPageStore);

    store.setSearchQuery('GROCERIES');

    expect(store.filteredExpenses().length).toBe(1);
  });
  test('should return no expenses when search query has no matches', () => {
    expensesStoreMock.expenses.set(expenses);

    const store = TestBed.inject(ExpensesPageStore);

    store.setSearchQuery('non-existent');

    expect(store.filteredExpenses().length).toBe(0);
  });

  test('should sort filtered expenses', () => {
    expensesStoreMock.expenses.set(expensesSortingMock);

    const store = TestBed.inject(ExpensesPageStore);

    store.setSearchQuery('groceries');
    store.setSort({
      active: 'date',
      direction: 'asc',
    });

    expect(store.sortedExpenses().length).toBe(2);
    expect(store.sortedExpenses()[0].id).toBe('1');
    expect(store.sortedExpenses().map((expense) => expense.id)).toEqual(['1', '3']);
  });

  test('should filter expenses by date from inclusively', () => {
    expensesStoreMock.expenses.set(expenses);
    const store = TestBed.inject(ExpensesPageStore);

    store.setFilters({
      dateFrom: '2026-08-10',
      dateTo: null,
      description: '',
      categoryId: null,
      amountFrom: null,
      amountTo: null,
    });

    expect(store.filteredExpenses().map((expense) => expense.id)).toEqual(['1']);
  });

  test('should filter expenses by date to inclusively', () => {
    expensesStoreMock.expenses.set(expenses);
    const store = TestBed.inject(ExpensesPageStore);

    store.setFilters({
      dateFrom: null,
      dateTo: '2026-08-09',
      description: '',
      categoryId: null,
      amountFrom: null,
      amountTo: null,
    });

    expect(store.filteredExpenses().map((expense) => expense.id)).toEqual(['2']);
  });

  test('should filter descriptions partially and case-insensitively', () => {
    expensesStoreMock.expenses.set(expenses);
    const store = TestBed.inject(ExpensesPageStore);

    store.setFilters({
      dateFrom: null,
      dateTo: null,
      description: '  ROCER  ',
      categoryId: null,
      amountFrom: null,
      amountTo: null,
    });

    expect(store.filteredExpenses().map((expense) => expense.id)).toEqual(['1']);
  });

  test('should filter expenses by category identifier', () => {
    expensesStoreMock.expenses.set(expenses);
    const store = TestBed.inject(ExpensesPageStore);

    store.setFilters({
      dateFrom: null,
      dateTo: null,
      description: '',
      categoryId: 'bills',
      amountFrom: null,
      amountTo: null,
    });

    expect(store.filteredExpenses().map((expense) => expense.id)).toEqual(['2']);
  });

  test('should filter by amount boundaries inclusively', () => {
    expensesStoreMock.expenses.set(expenses);
    const store = TestBed.inject(ExpensesPageStore);

    store.setFilters({
      dateFrom: null,
      dateTo: null,
      description: '',
      categoryId: null,
      amountFrom: 45,
      amountTo: 120,
    });

    expect(store.filteredExpenses().map((expense) => expense.id)).toEqual(['1', '2']);
  });

  test('should combine all active filters using AND logic', () => {
    expensesStoreMock.expenses.set(expenses);
    const store = TestBed.inject(ExpensesPageStore);

    store.setFilters({
      dateFrom: '2026-08-10',
      dateTo: '2026-08-10',
      description: 'gro',
      categoryId: 'food',
      amountFrom: 45,
      amountTo: 45,
    });

    expect(store.filteredExpenses().map((expense) => expense.id)).toEqual(['1']);
  });

  test('should clear structured and legacy filters', () => {
    expensesStoreMock.expenses.set(expenses);
    const store = TestBed.inject(ExpensesPageStore);

    store.setSearchQuery('groceries');
    store.setFilters({
      dateFrom: '2026-08-10',
      dateTo: '2026-08-10',
      description: 'groceries',
      categoryId: 'food',
      amountFrom: 45,
      amountTo: 45,
    });
    store.setSearchQuery('');
    store.clearFilters();

    expect(store.filteredExpenses().map((expense) => expense.id)).toEqual(['1', '2']);
  });

  test('should sort filtered expense results', () => {
    expensesStoreMock.expenses.set(expensesSortingMock);
    const store = TestBed.inject(ExpensesPageStore);

    store.setFilters({
      dateFrom: null,
      dateTo: null,
      description: 'groceries',
      categoryId: null,
      amountFrom: null,
      amountTo: null,
    });
    store.setSort({ active: 'amount', direction: 'asc' });

    expect(store.sortedExpenses().map((expense) => expense.id)).toEqual(['3', '1']);
  });
});

////////////////////// UI ZONE ////////////////////////////
describe('ExpensesPageUI', () => {
  let fixture: ComponentFixture<ExpensesPage>;

  // [MA] in fact, it is used, just not as openly as ESLint wants
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  let component: ExpensesPage;

  beforeEach(() => {
    expensesStoreMock.expenses.set([]);
    expensesStoreMock.loadExpenses.mockReset();
    expensesStoreMock.loading.set(false);
    expensesStoreMock.error.set(null);
    categoriesStoreMock.categories.set([]);
    categoriesStoreMock.loading.set(false);
    categoriesStoreMock.error.set(null);
    categoriesStoreMock.loadCategories.mockReset();
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        ExpensesPageStore,
        MatDialog,
        { provide: MAT_DIALOG_DATA, useValue: {} },
        { provide: MatDialogRef, useValue: {} },
        { provide: ExpensesStore, useValue: expensesStoreMock },
        { provide: CategoriesStore, useValue: categoriesStoreMock },
      ],
    });
    fixture = TestBed.createComponent(ExpensesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  test('should display loading state while expenses are loading', () => {
    expensesStoreMock.loading.set(true);

    fixture.detectChanges();

    const loadingEl = fixture.debugElement.query(By.css('#expensesPageLoadingText'));

    expect(loadingEl).toBeTruthy();
    expect(loadingEl.nativeElement.textContent).toContain('Loading...');

    expect(fixture.debugElement.query(By.css('#expensesPageContainer'))).toBeNull();
  });

  test('should expose loading state when categories are loading', () => {
    const store = TestBed.inject(ExpensesPageStore);

    categoriesStoreMock.loading.set(true);

    expect(store.isLoading()).toBe(true);
  });

  test('should display error state when loading expenses fails', () => {
    expensesStoreMock.error.set('Failed to load expenses.');

    fixture.detectChanges();

    const errorEl = fixture.debugElement.query(By.css('#expensesPageErrorText'));

    expect(errorEl).toBeTruthy();
    expect(errorEl.nativeElement.textContent).toContain('Failed to load expenses.');

    expect(fixture.debugElement.query(By.css('#expensesPageContainer'))).toBeNull();
  });
  test('should display empty state when there are no expenses', () => {
    fixture.detectChanges();

    const noExpensesEl = fixture.debugElement.query(By.css('#expensesPageNoExpensesText'));

    expect(noExpensesEl).toBeTruthy();
    expect(noExpensesEl.nativeElement.textContent).toContain('No expenses.');
  });

  //// Mat table related /////
  test('should display all configured expense table columns', () => {
    const COLUMNS = EXPENSE_TABLE_COLUMNS.map((column) => column.toLowerCase());
    expensesStoreMock.expenses.set([expenses[0]]);
    expensesStoreMock.expenseCount.set(1);

    fixture.detectChanges();

    const headers = fixture.debugElement.queryAll(By.css('tr[mat-header-row] th'));

    expect(headers.length).toBe(COLUMNS.length);

    const headerTexts = headers.map((header) => header.nativeElement.textContent.trim());

    expect(headerTexts.map((column) => column.toLowerCase())).toEqual(COLUMNS);
  });
  test('should display one table row for each expense', () => {
    expensesStoreMock.expenses.set(expenses);
    expensesStoreMock.expenseCount.set(expenses.length);

    fixture.detectChanges();

    const rows = fixture.debugElement.queryAll(By.css('tr[mat-row]'));

    expect(rows.length).toBe(expenses.length);
  });
  test('should display expense data in table row', () => {
    expensesStoreMock.expenses.set([expenses[0]]);
    expensesStoreMock.expenseCount.set(1);

    categoriesStoreMock.categories.set([
      {
        id: 'food',
        name: 'Food',
      },
    ]);

    fixture.detectChanges();

    const row = fixture.debugElement.query(By.css('tr[mat-row]'));

    expect(row).toBeTruthy();

    const cells = row.queryAll(By.css('td'));

    expect(cells[0].nativeElement.textContent).toContain('2026-08-10');
    expect(cells[1].nativeElement.textContent).toContain('Groceries');
    expect(cells[2].nativeElement.textContent).toContain('Food');
    expect(cells[3].nativeElement.textContent).toContain('45.00');
  });

  test('should not display table when there are no expenses', () => {
    expensesStoreMock.expenses.set([]);
    expensesStoreMock.expenseCount.set(0);

    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('table[mat-table]'))).toBeNull();

    expect(fixture.debugElement.query(By.css('#expensesPageNoExpensesText'))).toBeTruthy();
  });

  test('should sort rows when table sort changes', () => {
    expensesStoreMock.expenses.set([
      expenses[0], // 2026-08-10
      expenses[1], // 2026-08-09
    ]);
    expensesStoreMock.expenseCount.set(2);

    fixture.detectChanges();

    const sortHeader = fixture.debugElement.query(By.css('[mat-sort-header="date"]'));

    sortHeader.nativeElement.click();

    fixture.detectChanges();

    const rows = fixture.debugElement.queryAll(By.css('tr[mat-row]'));

    expect(rows[0].nativeElement.textContent).toContain('2026-08-09');
    expect(rows[1].nativeElement.textContent).toContain('2026-08-10');
  });

  test('should filter table rows when search query changes', () => {
    expensesStoreMock.expenses.set(expenses);
    expensesStoreMock.expenseCount.set(expenses.length);

    categoriesStoreMock.categories.set([
      {
        id: 'food',
        name: 'Food',
      },
      {
        id: 'bills',
        name: 'Bills',
      },
    ]);

    fixture.detectChanges();

    const searchInput = fixture.debugElement.query(
      By.css('#expensesPageSearchInput'),
    ).nativeElement;

    searchInput.value = 'groceries';
    searchInput.dispatchEvent(new Event('input'));

    fixture.detectChanges();

    const rows = fixture.debugElement.queryAll(By.css('tr[mat-row]'));

    expect(rows.length).toBe(1);
    expect(rows[0].nativeElement.textContent).toContain('Groceries');

    expect(fixture.nativeElement.textContent).not.toContain('Electricity');
  });

  test('should display no search results state when filter matches no expenses', () => {
    expensesStoreMock.expenses.set(expenses);
    expensesStoreMock.expenseCount.set(expenses.length);

    fixture.detectChanges();

    const searchInput = fixture.debugElement.query(
      By.css('#expensesPageSearchInput'),
    ).nativeElement;

    searchInput.value = 'does-not-exist';
    searchInput.dispatchEvent(new Event('input'));

    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('#expensesPageNoSearchResultsText'))).toBeTruthy();

    expect(fixture.debugElement.query(By.css('tr[mat-row]'))).toBeNull();
  });

  test('should apply structured filters from the filter panel', () => {
    expensesStoreMock.expenses.set(expenses);
    expensesStoreMock.expenseCount.set(expenses.length);
    fixture.detectChanges();

    const description = fixture.debugElement.query(
      By.css('#expensesFilterDescription'),
    ).nativeElement;
    description.value = 'electric';
    description.dispatchEvent(new Event('input'));

    fixture.debugElement.query(By.css('#expensesFilterApplyButton')).nativeElement.click();
    fixture.detectChanges();

    const rows = fixture.debugElement.queryAll(By.css('tr[mat-row]'));
    expect(rows.length).toBe(1);
    expect(rows[0].nativeElement.textContent).toContain('Electricity');
  });

  test('should clear active structured filters', () => {
    expensesStoreMock.expenses.set(expenses);
    expensesStoreMock.expenseCount.set(expenses.length);
    fixture.detectChanges();

    const description = fixture.debugElement.query(
      By.css('#expensesFilterDescription'),
    ).nativeElement;
    description.value = 'groceries';
    description.dispatchEvent(new Event('input'));
    fixture.debugElement.query(By.css('#expensesFilterApplyButton')).nativeElement.click();
    fixture.detectChanges();
    expect(fixture.debugElement.queryAll(By.css('tr[mat-row]')).length).toBe(1);

    fixture.debugElement.query(By.css('#expensesFilterClearButton')).nativeElement.click();
    fixture.detectChanges();

    expect(fixture.debugElement.queryAll(By.css('tr[mat-row]')).length).toBe(2);
  });

  test('should display invalid date range validation', () => {
    fixture.detectChanges();

    const dateFrom = fixture.debugElement.query(By.css('#expensesFilterDateFrom')).nativeElement;
    const dateTo = fixture.debugElement.query(By.css('#expensesFilterDateTo')).nativeElement;
    dateFrom.value = '2026-08-11';
    dateFrom.dispatchEvent(new Event('input'));
    dateTo.value = '2026-08-09';
    dateTo.dispatchEvent(new Event('input'));

    fixture.debugElement.query(By.css('#expensesFilterApplyButton')).nativeElement.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Date from cannot be later than date to.');
  });

  test('should display invalid amount range validation', () => {
    fixture.detectChanges();

    const amountFrom = fixture.debugElement.query(
      By.css('#expensesFilterAmountFrom'),
    ).nativeElement;
    const amountTo = fixture.debugElement.query(By.css('#expensesFilterAmountTo')).nativeElement;
    amountFrom.value = '200';
    amountFrom.dispatchEvent(new Event('input'));
    amountTo.value = '100';
    amountTo.dispatchEvent(new Event('input'));

    fixture.debugElement.query(By.css('#expensesFilterApplyButton')).nativeElement.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Amount from cannot be greater than amount to.',
    );
  });

  test('should display the filter section collapsed and expandable', () => {
    fixture.detectChanges();

    const panel = fixture.debugElement.query(By.css('#expensesFilterPanel'));
    const summary = fixture.debugElement.query(By.css('#expensesFilterToggle'));

    expect(panel).toBeTruthy();
    expect((panel.nativeElement as HTMLDetailsElement).open).toBe(false);
    expect(summary.nativeElement.textContent).toContain('Filters');

    panel.nativeElement.open = true;
    fixture.detectChanges();

    expect((panel.nativeElement as HTMLDetailsElement).open).toBe(true);
  });
});
