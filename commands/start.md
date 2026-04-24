---
description: Start or resume your personalized skill learning coach
---

Invoke the `skill-coach` orchestrator skill.

Read the startup context that was injected at the beginning of this session (look for the `--- SKILL COACH CONTEXT ---` block). If it indicates a first-time user or no progress file, run the onboarding flow via the `skill-selector` skill. If it indicates a returning user, use the routing logic in the `skill-coach` skill to resume from the correct point.

Begin immediately — greet the user and take the appropriate action based on their current state.
