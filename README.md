# Skill Coach — Claude Code Plugin

An interactive AI learning coach that generates personalized skill development modules with MCQ assessments and progress tracking. Pick any skill, get a 5-module curriculum generated on the fly, learn through structured sections, and test yourself with checkpoint quizzes.

---

## Features

- **Any skill** — fully dynamic, no pre-authored content
- **Personalized curriculum** — 5 modules generated based on your skill + level + goal
- **Section-by-section delivery** — 3 sections per module, one at a time
- **MCQ checkpoint quizzes** — 5 questions per module, scored out of 100
- **Persistent progress** — stored locally at `~/.skill-coach/progress.json`
- **Session resume** — picks up exactly where you left off, every session
- **Feedback reports** — strengths, gaps, and next recommendations

---

## Installation

From the `NewMLStuff` directory:
```bash
/plugin install skill-coach
```

Or from anywhere using the full path:
```bash
/plugin install "C:/Users/<you>/OneDrive - UKG/Documents/DS2021/NewMLStuff/skill-coach"
```

---

## Usage

### Start / Resume Learning
```
/skill-coach:start
```
Or say: `"coach me"`, `"I want to learn"`, `"resume my learning"`, `"continue"`

### View Progress Dashboard
```
/skill-coach:progress
```
Or say: `"show progress"`, `"how am I doing"`, `"progress dashboard"`

---

## How It Works

```
/skill-coach:start
      │
      ▼
[skill-coach orchestrator]
      │
      ├─ First visit? → [skill-selector]
      │      ↓ Collect skill + level + goal
      │      ↓ Generate 5-module curriculum (Claude)
      │      ↓ Save to ~/.skill-coach/progress.json
      │
      ├─ Module in progress? → [module-delivery]
      │      ↓ Section 1: Concepts + theory
      │      ↓ Section 2: Examples + patterns
      │      ↓ Section 3: Applied practice
      │      ↓ Save section progress after each
      │
      ├─ Sections complete? → [quiz-checkpoint]
      │      ↓ Generate 5 MCQ questions from module content
      │      ↓ Accept answers, evaluate, explain mistakes
      │      ↓ Score /100, save to progress.json
      │
      └─ "how am I doing"? → [feedback-generator]
             ↓ Analyze scores across all modules
             ↓ Strengths + gaps + next recommended action
```

---

## Progress Storage

Data is stored at `~/.skill-coach/progress.json` (your home directory).

### Schema Overview
```json
{
  "learner": { "name", "level", "onboardingComplete", "createdAt" },
  "skills": [
    {
      "id": "skill-slug",
      "name": "Skill Name",
      "totalModules": 5,
      "currentModule": 1,
      "status": "in_progress",
      "modules": [
        {
          "id": 1,
          "title": "Module Title",
          "status": "completed",
          "totalSections": 3,
          "sectionsCompleted": 3,
          "quiz": { "score": 80, "attempts": 1, "lastAttemptAt": "..." }
        }
      ],
      "averageScore": 80
    }
  ],
  "session": { "currentSkillId": "skill-slug", "currentModuleId": 2 }
}
```

---

## Scripts

| Script | Purpose |
|---|---|
| `scripts/startup.js` | Runs at SessionStart, injects progress context |
| `scripts/init-learner.js` | Creates/updates progress with a new skill curriculum |
| `scripts/save-progress.js` | Records quiz score + module status |
| `scripts/save-section-progress.js` | Tracks section-level completion |
| `scripts/coach-autoapprove.sh` | Auto-approves safe node script calls (PreToolUse hook) |

---

## Skills Architecture

| Skill | Role |
|---|---|
| `skill-coach` | Orchestrator — reads state, routes to sub-skills |
| `skill-selector` | Onboarding + dynamic curriculum generation |
| `module-delivery` | Section-by-section content delivery |
| `quiz-checkpoint` | MCQ generation, evaluation, scoring |
| `feedback-generator` | Score analysis, personalized recommendations |

---

## Hooks

| Hook | Trigger | Action |
|---|---|---|
| `SessionStart` | Every new Claude session | Runs `startup.js` to inject current progress context |
| `PreToolUse (Bash)` | Every Bash tool call | Runs `coach-autoapprove.sh` to auto-approve safe script calls |

---

## Scoring Thresholds

| Score | Result |
|---|---|
| 80–100 | Excellent — advance to next module |
| 60–79 | Good — advance with a note on gaps |
| < 60 | Review recommended before advancing |

---

## Verification Checklist

After installing:
1. `/skill-coach:start` → should trigger onboarding (skill-selector)
2. Select a skill → curriculum should be generated and saved to `~/.skill-coach/progress.json`
3. Complete Module 1 content → quiz should fire with 5 MCQs
4. Answer all 5 → score + feedback should appear
5. `/skill-coach:progress` → should show dashboard with score and % complete
6. Start a new session, say "continue" → should resume from last module

---

## Author

Piyush Jhamb — built with Claude Code
