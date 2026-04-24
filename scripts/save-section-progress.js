#!/usr/bin/env node
/**
 * save-section-progress.js
 * Increments sectionsCompleted for a given module in ~/.skill-coach/progress.json.
 * Also marks the module as 'in_progress' if it was 'not_started'.
 *
 * Usage:
 *   node save-section-progress.js --skillId "machine-learning" --moduleId 1 --section 2
 */

const fs   = require('fs');
const path = require('path');
const os   = require('os');

// ─── Parse CLI args ────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const get  = (flag) => { const i = args.indexOf(flag); return i !== -1 ? args[i + 1] : null; };

const skillId   = get('--skillId');
const moduleId  = parseInt(get('--moduleId'),  10);
const section   = parseInt(get('--section'),   10);

if (!skillId || isNaN(moduleId) || isNaN(section)) {
  console.error('Usage: node save-section-progress.js --skillId <id> --moduleId <n> --section <n>');
  process.exit(1);
}

// ─── Paths ─────────────────────────────────────────────────────────────────
const PROGRESS_FILE = path.join(os.homedir(), '.skill-coach', 'progress.json');

if (!fs.existsSync(PROGRESS_FILE)) {
  console.error(`Progress file not found: ${PROGRESS_FILE}`);
  process.exit(1);
}

const progress = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));

// ─── Find skill & module ───────────────────────────────────────────────────
const skill = progress.skills.find(s => s.id === skillId);
if (!skill) {
  console.error(`Skill "${skillId}" not found.`);
  process.exit(1);
}

const mod = skill.modules.find(m => m.id === moduleId);
if (!mod) {
  console.error(`Module ${moduleId} not found in skill "${skillId}".`);
  process.exit(1);
}

// ─── Update ────────────────────────────────────────────────────────────────
// Use the max of current vs incoming section number to avoid double-counting
if (section > mod.sectionsCompleted) {
  mod.sectionsCompleted = section;
}

if (mod.status === 'not_started') {
  mod.status = 'in_progress';
  if (skill.status === 'not_started') {
    skill.status = 'in_progress';
  }
}

skill.lastActivity = new Date().toISOString();
progress.session.currentSkillId  = skill.id;
progress.session.currentModuleId = moduleId;

// ─── Write ─────────────────────────────────────────────────────────────────
fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2), 'utf8');
console.log(`✅ Section ${section} of module ${moduleId} recorded for skill "${skillId}" (${mod.sectionsCompleted}/${mod.totalSections} sections).`);
