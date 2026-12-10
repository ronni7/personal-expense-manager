---
name: angular-upgrade
description: >
  Safely upgrade Angular applications between major versions.
  Use when migrating Angular Core, CLI, Material, CDK or related
  dependencies, reviewing migration schematics, or resolving
  framework compatibility issues.
---

# Angular Upgrade Workflow

## Objective

Perform controlled, incremental Angular upgrades while preserving
application functionality, architecture and test reliability.

## Phase 1: Repository Assessment

Before making changes:

1. Inspect package.json and package-lock.json.
2. Inspect Angular CLI and framework versions.
3. Inspect Angular Material and CDK versions.
4. Identify NgRx and third-party dependencies.
5. Inspect TypeScript, RxJS, Node.js and zone.js versions.
6. Review angular.json and tsconfig files.
7. Identify existing build and testing commands.
8. Inspect Docker and CI/CD configurations.

## Phase 2: Compatibility Research

Use official documentation:

- https://angular.dev/reference/versions
- https://angular.dev/update-guide
- https://angular.dev/reference/releases

Verify compatibility of every relevant dependency.

Do not assume that the latest version of a third-party
library is compatible with the target Angular version.

## Phase 3: Migration Planning

Prepare a migration plan containing:

- Required package updates.
- Required Node.js or TypeScript updates.
- Potential breaking changes.
- Migration schematics.
- Third-party compatibility risks.
- Required verification steps.

Wait for user approval before implementing the migration plan.

## Phase 4: Incremental Migration

1. Migrate one Angular major version at a time.
2. Use official Angular CLI update mechanisms.
3. Keep Angular framework packages aligned.
4. Update Material and CDK consistently.
5. Review migration schematic output.
6. Avoid unrelated dependency updates.
7. Inspect the complete Git diff.

Do not skip migration steps.

Do not use --force or --legacy-peer-deps
to conceal dependency conflicts.

## Phase 5: Verification

After every migration stage:

- Verify installed package versions.
- Run TypeScript compilation and production build.
- Run relevant unit and integration tests.
- Run Playwright tests where appropriate.
- Inspect Docker build.
- Review console errors and runtime behavior.

Do not proceed to the next major version
while unresolved regressions remain.

## Phase 6: Final Report

Summarize:

- Framework and dependency versions.
- Files changed.
- Breaking changes encountered.
- Migration decisions.
- Tests and builds executed.
- Known issues and outstanding risks.
