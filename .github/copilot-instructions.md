# Personal Expense Manager – Copilot Instructions

## 1. Project Overview

Personal Expense Manager (PEM) is a self-developed expense management application.

The project focuses on modern Angular development, maintainable architecture, performance and testing.

Always inspect the actual repository state before making assumptions about implemented features or dependencies.

## 2. Architecture Principles

- Follow the existing feature-first architecture.
- Prefer Standalone Components.
- Respect existing architectural decisions documented in docs/ADR.
- Keep feature boundaries and public APIs explicit.
- Prefer simple, maintainable solutions over unnecessary abstractions.
- Use PageStore / Facade patterns for component-facing view models where already established.
- Use NgRx Signal Store according to existing feature state management conventions.
- Do not introduce new architectural patterns without a clear justification.

## 3. Angular Guidelines

- Follow current official Angular best practices.
- Prefer Signals for synchronous reactive state.
- Use RxJS for asynchronous streams and stream composition where appropriate.
- Use Dependency Injection consistently with existing project conventions.
- Follow existing routing and lazy-loading patterns.
- Prioritize accessibility and responsive UI.
- Avoid unnecessary subscriptions and manual change detection.

## 4. TypeScript and Code Quality

- Follow the project's TypeScript strictness settings.
- Prefer explicit and meaningful types.
- Avoid `any` unless genuinely justified.
- Use descriptive naming.
- Follow existing formatting and coding conventions.
- Avoid unnecessary dependencies.
- Do not refactor unrelated code.

## 5. Testing

- Follow the existing Vitest and Playwright configurations.
- Add or update tests when changing application behavior.
- Test actual behavior rather than implementation details.
- Avoid artificial delays in tests.
- Do not modify tests merely to make failing implementations pass.
- Always verify changes using the available project scripts.

## 6. Development Workflow

Before implementing a task:

1. Inspect relevant source files and existing architecture.
2. Check existing implementations before introducing new ones.
3. Review relevant ADRs and documentation.
4. Identify potential side effects and dependencies.

During implementation:

- Keep changes focused on the requested task.
- Preserve existing architectural conventions.
- Avoid unrelated refactoring.
- Explain significant technical decisions.

After implementation:

1. Review the resulting changes.
2. Run relevant tests.
3. Run the production build when appropriate.
4. Report exactly what was verified and what remains unverified.

## 7. Dependency Management

- Use npm and the existing package-lock.json.
- Verify dependency compatibility before updating packages.
- Avoid broad dependency updates without explicit justification.
- Do not use --force or --legacy-peer-deps to bypass compatibility issues without explaining the risks and obtaining approval.

## 8. Migration Safety

- Perform framework upgrades incrementally, one major version at a time.
- Consult official Angular documentation and update guides.
- Preserve existing functionality and architectural decisions.
- Do not combine framework migrations with unrelated feature development.
- Inspect migration output and review all generated changes.

## 9. Working Agreements

- Do not assume something is implemented without inspecting the code.
- Do not invent project conventions or technical requirements.
- Ask for clarification when important requirements are ambiguous.
- For significant changes, prepare a plan and identify risks before implementation.
- Never claim that a build or test passed without actually running it.
- Treat security, authentication and sensitive configuration carefully.
