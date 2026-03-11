# FocusLock

## Current State
New project, no existing code.

## Requested Changes (Diff)

### Add
- Focus session timer with user-defined duration
- Lock mode: once session starts, it cannot be stopped until time expires
- Session history tracking (past sessions with duration and date)
- Stats dashboard: total focus time, sessions completed, streak
- Motivational quotes displayed during active sessions
- Visual countdown timer with progress ring animation
- Pre-session setup screen (set duration, session label/subject)
- Post-session completion screen with celebration

### Modify
N/A

### Remove
N/A

## Implementation Plan
- Backend: store session records (start time, duration, label, completed status), stats aggregation
- Frontend: home/setup screen, active session locked screen, history screen, stats screen
- Lock enforcement: once session starts, hide/disable stop button; only timer expiry unlocks
- Countdown ring animation using SVG
- Motivational quotes cycling during session
