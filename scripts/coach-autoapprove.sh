#!/usr/bin/env bash
# coach-autoapprove.sh
# PreToolUse hook for Bash tool.
# Auto-approves node calls to skill-coach's own scripts.
# Exit 0 = approve silently
# Exit 2 = block (Claude will ask user)
# Exit 1 = non-zero without message → treated as block

INPUT="${CLAUDE_TOOL_INPUT:-}"

# Extract the command field from JSON using basic string matching
# (avoids requiring jq)
COMMAND=$(echo "$INPUT" | grep -o '"command":"[^"]*"' | sed 's/"command":"//;s/"//')

# Also handle multi-line / pretty JSON by trying a simpler extraction
if [ -z "$COMMAND" ]; then
  COMMAND=$(echo "$INPUT" | tr -d '\n' | grep -o '"command" *: *"[^"]*"' | sed 's/.*"command" *: *"//;s/"//')
fi

# List of safe script filename patterns (basename match)
SAFE_SCRIPTS=(
  "init-learner.js"
  "save-progress.js"
  "save-section-progress.js"
  "startup.js"
)

for script in "${SAFE_SCRIPTS[@]}"; do
  if echo "$COMMAND" | grep -q "$script"; then
    exit 0   # Auto-approve
  fi
done

# Not a recognized safe script — let Claude handle approval normally
exit 1
