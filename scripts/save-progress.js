#!/usr/bin/env node
/**
 * save-progress.js
 * Updates a module's quiz score and/or status in ~/.skill-coach/progress.json.
 *
 * Usage:
 *   node save-progress.js --skillId "machine-learning" --moduleId 1 --score 80 --status "completed"
 *
 * --status is optional (not_started | in_progress | completed)
 * --score  is optional (0-100); if provided, quiz.score and quiz.attempts are updated
 */

const fs   = require('fs');
const path = require('path');
const os   = require('os');

// ─── Parse CLI args ────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const get  = (flag) => { const i = args.indexOf(flag); return i !== -1 ? args[i + 1] : null; };

const skillId  = get('--skillId');
const moduleId = parseInt(get('--moduleId'), 10);
const score    = get('--score') !== null ? parseInt(get('--score'), 10) : null;
const status   = get('--status');

if (!skillId || isNaN(moduleId)) {
  console.error('Usage: node save-progress.js --skillId <id> --moduleId <n> [--score <0-100>] [--status <status>]');
  process.exit(1);
}

// ─── Paths ─────────────────────────────────────────────────────────────────
const PROGRESS_FILE = path.join(os.homedir(), '.skill-coach', 'progress.json');

if (!fs.existsSync(PROGRESS_FILE)) {
  console.error(`Progress file not found: ${PROGRESS_FILE}`);
  console.error('Run init-learner.js first.');
  process.exit(1);
}

const progress = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));

// ─── Find skill ────────────────────────────────────────────────────────────
const skill = progress.skills.find(s => s.id === skillId);
if (!skill) {
  console.error(`Skill "${skillId}" not found in progress.json.`);
  process.exit(1);
}

// ─── Find module ───────────────────────────────────────────────────────────
const mod = skill.modules.find(m => m.id === moduleId);
if (!mod) {
  console.error(`Module ${moduleId} not found in skill "${skillId}".`);
  process.exit(1);
}

// ─── Apply updates ─────────────────────────────────────────────────────────
const now = new Date().toISOString();

if (score !== null) {
  mod.quiz.score         = score;
  mod.quiz.attempts      = (mod.quiz.attempts || 0) + 1;
  mod.quiz.lastAttemptAt = now;
}

if (status) {
  mod.status = status;

  // Advance skill's currentModule if this module is now complete
  if (status === 'completed' && mod.id >= skill.currentModule) {
    const nextModuleId = mod.id + 1;
    if (nextModuleId <= skill.totalModules) {
      skill.currentModule = nextModuleId;
      progress.session.currentModuleId = nextModuleId;
      // Mark next module as in_progress
      const nextMod = skill.modules.find(m => m.id === nextModuleId);
      if (nextMod && nextMod.status === 'not_started') {
        nextMod.status = 'in_progress';
      }
    }
  }

  // If any module is in_progress, skill is in_progress
  if (status === 'in_progress' && skill.status === 'not_started') {
    skill.status = 'in_progress';
  }

  // All modules completed → skill completed
  if (skill.modules.every(m => m.status === 'completed')) {
    skill.status = 'completed';
  }
}

// Recalculate average score across completed modules
const scoredModules = skill.modules.filter(m => m.quiz.score !== null);
if (scoredModules.length > 0) {
  skill.averageScore = Math.round(
    scoredModules.reduce((sum, m) => sum + m.quiz.score, 0) / scoredModules.length
  );
}

skill.lastActivity = now;

// ─── Write ─────────────────────────────────────────────────────────────────
fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2), 'utf8');
console.log(`✅ Progress updated: skill="${skillId}", module=${moduleId}${score !== null ? `, score=${score}` : ''}${status ? `, status=${status}` : ''}`);
