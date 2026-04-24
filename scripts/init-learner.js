#!/usr/bin/env node
/**
 * init-learner.js
 * Creates or updates ~/.skill-coach/progress.json with a new skill curriculum.
 *
 * Usage:
 *   node init-learner.js --name "Piyush" --level "intermediate" \
 *     --skill "Machine Learning" \
 *     --modules '[{"id":1,"title":"Foundations"},{"id":2,"title":"Core Concepts"}]'
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

// ─── Parse CLI args ────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const get = (flag) => {
  const idx = args.indexOf(flag);
  return idx !== -1 ? args[idx + 1] : null;
};

const name      = get('--name');
const level     = get('--level');
const skillName = get('--skill');
const modulesRaw = get('--modules');

if (!name || !level || !skillName || !modulesRaw) {
  console.error('Usage: node init-learner.js --name <name> --level <level> --skill <skill> --modules <json>');
  process.exit(1);
}

let parsedModules;
try {
  parsedModules = JSON.parse(modulesRaw);
} catch (e) {
  console.error('--modules must be valid JSON. Error:', e.message);
  process.exit(1);
}

// ─── Paths ─────────────────────────────────────────────────────────────────
const COACH_DIR  = path.join(os.homedir(), '.skill-coach');
const PROGRESS_FILE = path.join(COACH_DIR, 'progress.json');

if (!fs.existsSync(COACH_DIR)) {
  fs.mkdirSync(COACH_DIR, { recursive: true });
}

// ─── Build skill object ────────────────────────────────────────────────────
const slugify = (str) => str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const now = new Date().toISOString();
const skillId = slugify(skillName);

const modules = parsedModules.map((mod, idx) => ({
  id:               mod.id ?? idx + 1,
  title:            mod.title,
  status:           'not_started',
  totalSections:    3,
  sectionsCompleted: 0,
  quiz: {
    score:         null,
    attempts:      0,
    lastAttemptAt: null
  }
}));

const newSkill = {
  id:            skillId,
  name:          skillName,
  totalModules:  modules.length,
  currentModule: 1,
  status:        'not_started',
  modules,
  averageScore:  null,
  startedAt:     now,
  lastActivity:  now
};

// ─── Load existing or create fresh progress ────────────────────────────────
let progress;
if (fs.existsSync(PROGRESS_FILE)) {
  try {
    progress = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
  } catch {
    progress = null;
  }
}

if (!progress) {
  progress = {
    learner: {
      name,
      level,
      onboardingComplete: true,
      createdAt: now
    },
    skills:  [],
    session: {
      currentSkillId:  skillId,
      currentModuleId: 1
    }
  };
} else {
  // Update learner info if re-running
  progress.learner.name  = name;
  progress.learner.level = level;
  progress.learner.onboardingComplete = true;
}

// Upsert skill — if it already exists, replace it; otherwise append
const existingIdx = progress.skills.findIndex(s => s.id === skillId);
if (existingIdx !== -1) {
  progress.skills[existingIdx] = newSkill;
} else {
  progress.skills.push(newSkill);
}

// Point session at this skill
progress.session = { currentSkillId: skillId, currentModuleId: 1 };

// ─── Write ─────────────────────────────────────────────────────────────────
fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2), 'utf8');
console.log(`✅ Skill "${skillName}" initialized for ${name} (${level}).`);
console.log(`   Progress saved to: ${PROGRESS_FILE}`);
