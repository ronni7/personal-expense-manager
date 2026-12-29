import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { expect, test } from 'vitest';

import { ExpenseFilterPanel } from './expense-filter-panel';

describe('ExpenseFilterPanel', () => {
  let fixture: ComponentFixture<ExpenseFilterPanel>;
  let component: ExpenseFilterPanel;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpenseFilterPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpenseFilterPanel);
    fixture.componentRef.setInput('categories', [
      { id: 'food', name: 'Food' },
      { id: 'bills', name: 'Bills' },
    ]);
    fixture.componentRef.setInput('activeFilterCount', 0);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  test('should create an expandable panel', () => {
    const panel = fixture.debugElement.query(By.css('#expensesFilterPanel'));

    expect(component).toBeTruthy();
    expect((panel.nativeElement as HTMLDetailsElement).open).toBe(false);
  });

  test('should emit trimmed filter criteria when apply is clicked', () => {
    const emitted: unknown[] = [];
    component.applyFilters.subscribe((criteria) => emitted.push(criteria));

    const description = fixture.debugElement.query(
      By.css('#expensesFilterDescription'),
    ).nativeElement;
    description.value = '  groceries  ';
    description.dispatchEvent(new Event('input'));

    fixture.debugElement.query(By.css('#expensesFilterApplyButton')).nativeElement.click();

    expect(emitted).toEqual([
      {
        dateFrom: null,
        dateTo: null,
        description: 'groceries',
        categoryId: null,
        amountFrom: null,
        amountTo: null,
      },
    ]);
  });

  test('should emit clear and reset form values', () => {
    let cleared = false;
    component.clearFilters.subscribe(() => (cleared = true));

    const description = fixture.debugElement.query(
      By.css('#expensesFilterDescription'),
    ).nativeElement;
    description.value = 'groceries';
    description.dispatchEvent(new Event('input'));

    fixture.debugElement.query(By.css('#expensesFilterClearButton')).nativeElement.click();

    expect(cleared).toBe(true);
  });

  test('should display date range validation', () => {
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
});
