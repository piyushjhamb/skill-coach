---
description: Show your skill learning progress dashboard
---

Read the learner's progress from `~/.skill-coach/progress.json` and display a comprehensive progress dashboard.

First, read the progress file:
```bash
node -e "const fs=require('fs'),p=require('path'),o=require('os'); console.log(fs.readFileSync(p.join(o.homedir(),'.skill-coach','progress.json'),'utf8'))"
```

If the file doesn't exist, tell the user they haven't started yet and prompt them to run `/skill-coach:start`.

If it exists, display a formatted dashboard:

```
╔══════════════════════════════════════════════════════╗
║           SKILL COACH — PROGRESS DASHBOARD           ║
╚══════════════════════════════════════════════════════╝

Learner: [name] | Level: [level]
Last Activity: [lastActivity date, formatted as "April 23, 2026"]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[For each skill:]

📚 [Skill Name]  ([status])
   Progress: [completedModules]/[totalModules] modules  ([pct]%)
   Avg Score: [averageScore ?? 'No quizzes yet']

   Modules:
   ├─ Module 1: [title]  [status icon]  Score: [score ?? '—']
   ├─ Module 2: [title]  [status icon]  Score: [score ?? '—']
   ├─ Module 3: [title]  [status icon]  Score: [score ?? '—']
   ├─ Module 4: [title]  [status icon]  Score: [score ?? '—']
   └─ Module 5: [title]  [status icon]  Score: [score ?? '—']

[Status icons: ✅ completed | 🔄 in_progress | ⬜ not_started]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Current Session:
  Active Skill: [currentSkillId]
  Active Module: [currentModuleId]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

After displaying, ask: "Want to continue learning, see detailed feedback, or start a new skill?"

Then use the `feedback-generator` skill if they want analysis, or the `skill-coach` orchestrator for other actions.
