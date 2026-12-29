import { Component, input, output, signal } from '@angular/core';
import { FormField, form, validate } from '@angular/forms/signals';

import { Category } from '../../../categories/model/category.model';
import {
  EMPTY_EXPENSE_FILTER_FORM,
  ExpenseFilterCriteria,
  ExpenseFilterFormModel,
} from '../../model/expense-filter.model';

@Component({
  selector: 'app-expense-filter-panel',
  imports: [FormField],
  templateUrl: './expense-filter-panel.html',
  styleUrl: './expense-filter-panel.scss',
})
export class ExpenseFilterPanel {
  readonly categories = input.required<readonly Category[]>();
  readonly activeFilterCount = input.required<number>();

  readonly applyFilters = output<ExpenseFilterCriteria>();
  readonly clearFilters = output<void>();

  protected readonly filterModel = signal<ExpenseFilterFormModel>({
    ...EMPTY_EXPENSE_FILTER_FORM,
  });

  protected readonly filterForm = form(this.filterModel, (path) => {
    validate(path.dateTo, ({ value, valueOf }) => {
      const dateFrom = valueOf(path.dateFrom);
      const dateTo = value();

      if (dateFrom && dateTo && dateFrom > dateTo) {
        return {
          kind: 'date-range',
          message: 'Date from cannot be later than date to.',
        };
      }

      return undefined;
    });

    validate(path.amountTo, ({ value, valueOf }) => {
      const amountFromValue = valueOf(path.amountFrom);
      const amountToValue = value();

      if (amountFromValue != null && amountToValue != null) {
        const amountFrom = Number(amountFromValue);
        const amountTo = Number(amountToValue);

        if (Number.isFinite(amountFrom) && Number.isFinite(amountTo) && amountFrom > amountTo) {
          return {
            kind: 'amount-range',
            message: 'Amount from cannot be greater than amount to.',
          };
        }
      }

      return undefined;
    });

    validate(path.amountFrom, ({ value }) => this.validateOptionalAmount(value()));
    validate(path.amountTo, ({ value }) => this.validateOptionalAmount(value()));
  });

  private validateOptionalAmount(value: string): { kind: string; message: string } | undefined {
    const rawValue = value?.trim() ?? '';

    if (!rawValue) {
      return undefined;
    }

    const amount = Number(rawValue);

    if (!Number.isFinite(amount)) {
      return { kind: 'number', message: 'Enter a valid amount.' };
    }

    return undefined;
  }

  protected onApplyFilters(event: Event): void {
    event.preventDefault();

    if (!this.filterForm().valid()) {
      this.filterForm().markAsTouched();
      return;
    }

    const value = this.filterModel();

    this.applyFilters.emit({
      dateFrom: value.dateFrom || null,
      dateTo: value.dateTo || null,
      description: value.description.trim(),
      categoryId: value.categoryId || null,
      amountFrom: value.amountFrom ? Number(value.amountFrom) : null,
      amountTo: value.amountTo ? Number(value.amountTo) : null,
    });
  }

  protected onClearFilters(): void {
    this.filterForm().reset({ ...EMPTY_EXPENSE_FILTER_FORM });
    this.clearFilters.emit();
  }
}
