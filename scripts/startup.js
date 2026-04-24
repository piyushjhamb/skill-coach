#!/usr/bin/env node
/**
 * startup.js
 * Runs on SessionStart hook. Reads ~/.skill-coach/progress.json and emits
 * a formatted context block that Claude picks up at the start of every session.
 *
 * Output is printed to stdout — Claude Code captures hook stdout and injects
 * it into the session context automatically.
 */

const fs   = require('fs');
const path = require('path');
const os   = require('os');

const PROGRESS_FILE = path.join(os.homedir(), '.skill-coach', 'progress.json');

// ─── No progress file → first-time user ───────────────────────────────────
if (!fs.existsSync(PROGRESS_FILE)) {
  console.log([
    '--- SKILL COACH CONTEXT ---',
    'STATUS: No learning profile found. This is a first-time user.',
    'ACTION: When the user runs /skill-coach:start, run the skill-selector onboarding flow.',
    '--- END SKILL COACH CONTEXT ---'
  ].join('\n'));
  process.exit(0);
}

// ─── Parse progress ────────────────────────────────────────────────────────
let progress;
try {
  progress = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
} catch (e) {
  console.log('--- SKILL COACH CONTEXT ---\nSTATUS: Progress file exists but could not be parsed.\n--- END SKILL COACH CONTEXT ---');
  process.exit(0);
}

const { learner, skills, session } = progress;

// ─── Overall completion ────────────────────────────────────────────────────
const totalModulesAllSkills     = skills.reduce((s, sk) => s + sk.totalModules, 0);
const completedModulesAllSkills = skills.reduce((s, sk) => s + sk.modules.filter(m => m.status === 'completed').length, 0);
const overallPct = totalModulesAllSkills > 0
  ? Math.round((completedModulesAllSkills / totalModulesAllSkills) * 100)
  : 0;

// ─── Current skill details ─────────────────────────────────────────────────
const currentSkill = skills.find(s => s.id === session.currentSkillId);
let currentSkillBlock = 'No active skill.';
if (currentSkill) {
  const currentMod = currentSkill.modules.find(m => m.id === session.currentModuleId)
    || currentSkill.modules.find(m => m.id === currentSkill.currentModule);

  const completedInSkill = currentSkill.modules.filter(m => m.status === 'completed').length;
  const skillPct = Math.round((completedInSkill / currentSkill.totalModules) * 100);

  currentSkillBlock = [
    `Skill:         ${currentSkill.name} (${currentSkill.id})`,
    `Level:         ${learner.level}`,
    `Skill Status:  ${currentSkill.status} — ${skillPct}% complete (${completedInSkill}/${currentSkill.totalModules} modules)`,
    `Current Module: #${currentMod ? currentMod.id : '?'} — "${currentMod ? currentMod.title : 'Unknown'}"`,
    `Module Status: ${currentMod ? currentMod.status : 'unknown'} (${currentMod ? currentMod.sectionsCompleted : 0}/${currentMod ? currentMod.totalSections : 3} sections)`,
    currentMod && currentMod.quiz.score !== null
      ? `Last Quiz Score: ${currentMod.quiz.score}/100`
      : `Last Quiz Score: Not yet taken`,
    currentSkill.averageScore !== null
      ? `Avg Score:     ${currentSkill.averageScore}/100`
      : `Avg Score:     N/A`
  ].join('\n');
}

// ─── Skills summary ────────────────────────────────────────────────────────
const skillsSummary = skills.map(sk => {
  const done = sk.modules.filter(m => m.status === 'completed').length;
  return `  • ${sk.name}: ${done}/${sk.totalModules} modules, avg score: ${sk.averageScore ?? 'N/A'}`;
}).join('\n');

// ─── Emit context block ────────────────────────────────────────────────────
const lines = [
  '--- SKILL COACH CONTEXT (injected at session start) ---',
  `Learner:       ${learner.name} | Onboarded: ${learner.onboardingComplete ? 'Yes' : 'No'}`,
  `Overall Progress: ${overallPct}% across ${skills.length} skill(s)`,
  '',
  '[ CURRENT SKILL ]',
  currentSkillBlock,
  '',
  '[ ALL SKILLS ]',
  skillsSummary || '  None yet.',
  '',
  'INSTRUCTIONS FOR CLAUDE:',
  '  • If user says "continue" or "resume", use the CURRENT SKILL details above to pick up from where they left off.',
  '  • If currentModule status is "in_progress" with sections remaining, continue module delivery.',
  '  • If all sections are complete but quiz not taken, offer the quiz.',
  '  • If quiz is complete, offer to advance to next module or provide feedback.',
  '--- END SKILL COACH CONTEXT ---'
];

console.log(lines.join('\n'));
