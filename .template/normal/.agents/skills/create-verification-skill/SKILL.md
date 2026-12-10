---
name: create-verification-skill
description: Create and exercise a project-local skill for verifying an application's user journeys through its real UI, CLI, or public API. Use when asked to build a reusable app verification workflow.
whenToUse: Building a reusable app verification workflow for real UI, CLI, or public API journeys.
---

# Create an app verification skill

Identify a user journey from the project's routes, commands, or usage docs. Find the actual startup command, fixtures, readiness signal, and any existing driver or end-to-end tests. Reuse those entry points. Establish which process, data directory, account, or port belongs to the verification run.

Create `verify-<app>/SKILL.md` in the project's skill directory, using `.agents/skills/` in these templates. Give it a concrete name and description. Include the working directory, commands, inputs, and expected observations someone needs from a fresh checkout. Keep reusable scripts beside the generated skill or point to the project's existing harness.

- **Launch and doctor.** Start with isolated state, perform the required setup, and check the instance is ready for the journey. For a short-lived CLI, use the project's normal invocation and exercise a read-only command.
- **Drive and observe.** Perform the action through the same controls, command, or public endpoint a user would use. Assert the resulting state or side effect and capture evidence of both the action and result.
- **Cleanup.** Release only resources owned by this run, including on failure. Store evidence outside the disposable state and identify where to find it.

Seed a feature map under the generated skill's `features/` directory. Index the mapped journeys by user action. For each, record its entry point, prerequisites, driver steps, and observable success condition. Link existing tests or fixtures where they already supply those details.

Follow the generated instructions end to end for at least one mapped journey. Check the assertion, run cleanup, and confirm the evidence still exists. Report the exact journey exercised, its result, and which mapped journeys or target environments remain untried. If startup or a prerequisite fails, report the failing step and leave that journey unverified.
