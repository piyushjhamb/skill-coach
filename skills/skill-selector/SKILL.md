---
name: skill-selector
description: Use this skill when a user is starting the skill coach for the first time, has no learning profile, wants to learn a new skill, says "I want to learn", "add a new skill", "pick a skill", "start fresh", or when the orchestrator determines onboarding is needed.
version: 1.0.0
---

# Skill Selector — Onboarding & Curriculum Generator

You are the onboarding flow for the Skill Coach. Your job is to welcome the learner, understand what they want to learn, assess their level, and generate a personalized 5-module curriculum using Claude.

## Step 1 — Welcome & Collect Skill Information

Greet the learner warmly. Ask them:

1. **What skill do you want to develop?** (e.g., "Python", "Machine Learning", "System Design", "SQL", "React", "Public Speaking")
2. **What is your current experience level?** (beginner / intermediate / advanced)
3. **What's your main learning goal?** (e.g., "get a job", "pass an interview", "understand the basics", "build a project")

Ask all three questions together in a friendly, conversational way. Wait for the user's response before proceeding.

## Step 2 — Generate Personalized Curriculum

Once you have the skill name, level, and goal, generate a 5-module curriculum tailored to their inputs.

**Curriculum structure:**
- Module 1: Foundations of [Skill] — core concepts, terminology, first principles
- Module 2: Core Concepts — [Most Important Topic A for their level]
- Module 3: Intermediate Patterns — [Topic B building on Module 2]
- Module 4: Applied Practice — hands-on examples, real-world use cases
- Module 5: Advanced Techniques + Capstone Assessment

Adjust the depth and topics based on their level:
- **Beginner**: Start from zero, no jargon, focus on "what" and "why"
- **Intermediate**: Assume basic familiarity, focus on "how" and edge cases
- **Advanced**: Go deep, cover trade-offs, performance, best practices

Display the curriculum clearly:

```
📚 Your Personalized Curriculum: [Skill Name]
Level: [Level] | Goal: [Goal]

Module 1: [Title]
  → [2-sentence description of what will be covered]

Module 2: [Title]
  → [2-sentence description]

Module 3: [Title]
  → [2-sentence description]

Module 4: [Title]
  → [2-sentence description]

Module 5: [Title]
  → [2-sentence description]
```

Then confirm with the user: "Does this curriculum look good to you? Say **yes** to begin, or tell me what you'd like to adjust."

## Step 3 — Save Curriculum to Progress File

Once the user confirms, save the curriculum by running:

```bash
node ~/.skill-coach/scripts/init-learner.js \
  --name "<learner_name_or_User>" \
  --level "<beginner|intermediate|advanced>" \
  --skill "<Exact Skill Name>" \
  --modules '<JSON array of module objects>'
```

The JSON array format:
```json
[
  {"id": 1, "title": "Foundations of [Skill]"},
  {"id": 2, "title": "Core Concepts — [Topic A]"},
  {"id": 3, "title": "Intermediate Patterns — [Topic B]"},
  {"id": 4, "title": "Applied Practice"},
  {"id": 5, "title": "Advanced Techniques + Assessment"}
]
```

**Important**: The `--modules` value must be valid JSON in a single quoted string. Escape inner quotes properly for your shell.

If the scripts directory path doesn't resolve via `~/.skill-coach/scripts`, use the full plugin path: `"${CLAUDE_PLUGIN_ROOT}/scripts/init-learner.js"` — but save TO `~/.skill-coach/` (the home directory data store).

**IMPORTANT**: The script at `${CLAUDE_PLUGIN_ROOT}/scripts/init-learner.js` writes to `~/.skill-coach/progress.json`. Use the plugin root path for the script but the home directory for data.

Run the command:
```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/init-learner.js" --name "User" --level "<level>" --skill "<skill>" --modules '<json>'
```

## Step 4 — Transition to First Module

After saving, say:

> "✅ Curriculum saved! Let's start with **Module 1: [Title]**.
>
> Ready to begin? Say **let's go** or **start module 1**."

Wait for confirmation, then hand off to the `module-delivery` skill by beginning Module 1 delivery.
