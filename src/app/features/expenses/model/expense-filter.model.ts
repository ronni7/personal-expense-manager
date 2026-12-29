export interface ExpenseFilterFormModel {
  dateFrom: string;
  dateTo: string;
  description: string;
  categoryId: string;
  amountFrom: string;
  amountTo: string;
}

export interface ExpenseFilterCriteria {
  dateFrom: string | null;
  dateTo: string | null;
  description: string;
  categoryId: string | null;
  amountFrom: number | null;
  amountTo: number | null;
}

export const EMPTY_EXPENSE_FILTER_FORM: ExpenseFilterFormModel = {
  dateFrom: '',
  dateTo: '',
  description: '',
  categoryId: '',
  amountFrom: '',
  amountTo: '',
};

export const EMPTY_EXPENSE_FILTER_CRITERIA: ExpenseFilterCriteria = {
  dateFrom: null,
  dateTo: null,
  description: '',
  categoryId: null,
  amountFrom: null,
  amountTo: null,
};
