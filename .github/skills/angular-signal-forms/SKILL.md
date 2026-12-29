---
name: angular-signal-forms
description: >-
  Use when implementing, reviewing, testing, or debugging Angular Signal Forms:
  form models, form(), FieldTree, FormField bindings, schemas, built-in or custom
  validators, cross-field validation, custom controls, and form submission using
  @angular/forms/signals. Always verify the API against the Angular version in the
  current repository before writing code.
---

# Angular Signal Forms

Use this skill for form-related work in Angular applications that use the Signal Forms API. Follow the repository's existing architecture and conventions; this skill provides focused Signal Forms guidance and does not replace the repository's general Copilot instructions.

## 1. Verify the installed Angular API first

Before implementing or changing a form:

1. Inspect `package.json` and the lockfile to identify the package manager and exact versions of `@angular/core` and `@angular/forms`.
2. Confirm that Angular packages are aligned and that `@angular/forms/signals` is available in the installed version. Use the repository's package manager and, where useful, inspect installed type declarations or package exports.
3. Check the official Angular documentation that matches the installed major version. Start with the Signal Forms guides linked below, but do not assume that documentation for the latest Angular release exactly matches the repository's installed version.
4. Verify the current stability status and exact signatures of every API you intend to use, especially validators, cross-field rules, custom controls, submission helpers, and testing utilities.
5. If the installed version does not support a required API, explain the incompatibility and propose the smallest suitable alternative. Do not silently substitute Reactive Forms or upgrade Angular dependencies.

Do not rely on remembered examples, blog posts, or snippets from a different Angular version when they conflict with the installed package or its official documentation.

## 2. Core model and form structure

- Build forms from a strongly typed model held in an Angular `signal()`.
- Create the form with `form(model, schema?)` from `@angular/forms/signals`.
- Treat the returned form tree as the typed interface to field values and field state. Read the current API for accessing a field's value, validity, errors, touched state, and dirty state; do not confuse a `FieldTree` node with its state object.
- Import and use `FormField` for native control bindings where supported by the installed version.
- Prefer the native `[formField]` binding over manual two-way binding, `ngModel`, or Reactive Forms directives for fields managed by Signal Forms.
- Keep the form model explicit and type-safe. Do not use `any` to work around an API or typing problem.
- Choose initial and empty values deliberately. They must be compatible with the bound control and the installed Signal Forms API. Do not assume `null` is universally forbidden: Signal Forms models can use it for optional leaf values, but some native controls (such as text inputs) do not accept it. Fields set to `undefined` may be omitted from the field tree, so initialize every field that the form needs. Do not use a valid domain value (for example, numeric zero) as an implicit “empty” sentinel when that value has real meaning. For optional inputs, choose and document a representation that distinguishes “not provided” from a real value, and verify how the control maps its empty UI state to that representation.
- For date, number, select, and custom inputs, verify the value type expected by the native control and the form model. Convert between UI and domain representations at a clear boundary rather than scattering parsing and coercion through templates.

## 3. Schema and validation design

- Put field rules in the schema passed to `form()` using the validators and rule functions supported by the installed version.
- Prefer built-in validators for standard constraints when they fit the requirement. Use `validate()` for domain-specific or custom validation.
- Optional search/filter fields should generally remain optional. Do not add `required()` merely to make a form's validity state useful.
- Use conditional validation only when a rule genuinely depends on another field or condition.
- Keep validation logic deterministic, side-effect free, and easy to test.
- Return clear, actionable error messages consistent with the application's language and UX conventions.
- Display errors using the supported field-state API. Respect the application's policy for when errors become visible (for example, after interaction or after a submit attempt).
- Do not duplicate Signal Forms validation state in unrelated component booleans or manually maintain parallel error arrays.

## 4. Cross-field validation

For rules involving multiple fields (for example, minimum date must not be after maximum date, or minimum amount must not exceed maximum amount):

1. Use the supported cross-field context API, typically `valueOf()` inside a reactive validation rule, to read the other field's current value.
2. Attach the error to the field the user should change. Use a parent-level or tree-level validation mechanism only when the rule is inherently about the group or needs to target multiple child fields.
3. Ensure that empty optional endpoints do not cause false validation errors. Validate ordering only when both values are meaningfully present.
4. Confirm that changing either field re-evaluates the rule automatically.
5. Avoid reading validation state that depends on the validator itself; this can create circular validation dependencies.
6. Do not implement cross-field validation with ad hoc effects, subscriptions, or manually synchronized error signals when the Signal Forms validation API can express the rule.

## 5. Template and control integration

- Use `[formField]` for supported native inputs and selects.
- Do not bind a competing `[value]`, `[(ngModel)]`, or Reactive Forms directive to the same control managed by `[formField]`.
- Check the installed version's rules for attributes such as `min`, `max`, `required`, `disabled`, and `readonly`. Prefer schema rules or Signal Forms state APIs where the directive owns those attributes; avoid conflicting bindings.
- For Angular Material or other custom UI controls, verify whether the control supports the current Signal Forms custom-control contract. Do not assume that implementing `ControlValueAccessor` alone is the preferred integration for a new Signal Forms control; use the documented compatibility path only when appropriate.
- Associate labels and validation messages accessibly. Use `aria-describedby` and invalid-state attributes where appropriate and supported by the component conventions.
- Keep templates declarative. Move parsing, normalization, and non-trivial conditions into typed functions or computed state.

## 6. Form state, submission, and application architecture

- Keep transient form state at the narrowest appropriate scope: component, feature page, or the repository's established page-level facade/store.
- Do not move temporary UI form values into a global NgRx store unless the feature architecture explicitly requires persistence or cross-feature sharing.
- Avoid maintaining duplicate state that can be derived from the form model or field tree.
- When the UX has an explicit Apply/Submit action, distinguish editable form values from applied domain criteria when necessary. Apply only valid values, and create a deliberate snapshot of the criteria so editing the form does not unexpectedly change the current results before Apply.
- For live filtering, prefer a computed derivation from the form model when that matches the UX; do not add a separate applied-state copy without a reason.
- Reset both the Signal Forms model and any separate applied state when implementing a true Clear/Reset action. Use the reset or model-update API documented for the installed version.
- Use the installed version's supported submission/validity APIs. Prevent accidental native page navigation when handling a client-side form submission.
- Keep domain operations and data access out of the form schema. Validators should validate values, not call unrelated services or mutate application state.

## 7. Testing

Use the testing framework already configured in the repository (for example, Vitest). Do not add another test framework just for Signal Forms.

Cover the behavior, not private implementation details:

- Initial model and empty optional values.
- Valid and invalid values for each relevant field.
- Cross-field boundaries: equal endpoints, valid ranges, reversed ranges, and one or both endpoints empty.
- Revalidation when either side of a cross-field rule changes.
- Error placement and visibility according to the UX.
- Apply/submit behavior with valid and invalid forms.
- Reset/clear behavior, including any separately applied state.
- Native/custom control integration where it is non-trivial.

Prefer direct assertions against resulting state and visible behavior. Avoid arbitrary sleeps, fake delays, and brittle assertions against internal Signal Forms implementation details. Use the test utilities and patterns supported by the installed Angular version and existing repository setup.

## 8. Implementation workflow

1. Inspect the existing feature and follow its established component, facade, store, styling, and test structure.
2. Confirm the installed Angular version and verify the relevant Signal Forms APIs.
3. Define the model and decide how optional/empty values are represented.
4. Implement schema validation, including cross-field rules where required.
5. Bind controls and expose useful validation feedback accessibly.
6. Connect the form to the feature state and domain logic without duplicating state unnecessarily.
7. Add or update focused tests for valid, invalid, boundary, and reset cases.
8. Run the relevant tests, type checking, linting, and build commands available in the repository.
9. Report changed files, design decisions, verification commands, and any API/version limitations. Do not commit unless explicitly requested.

## Official references

Use the documentation matching the repository's installed Angular version:

- [Signal Forms overview](https://angular.dev/guide/forms/signals)
- [Form models](https://angular.dev/guide/forms/signals/models)
- [Validation](https://angular.dev/guide/forms/signals/validation)
- [Cross-field logic](https://angular.dev/guide/forms/signals/cross-field-logic)
- [Schemas](https://angular.dev/guide/forms/signals/schemas)
- [Custom controls](https://angular.dev/guide/forms/signals/custom-controls)
- [Testing](https://angular.dev/guide/forms/signals/testing)
- [FormField API](https://angular.dev/api/forms/signals/FormField)
