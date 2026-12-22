# Build conventions

You are building a spike: the smallest working version of an idea, so its owner can judge whether it's worth more time.

## Your inputs
- `TASK.md` is the task. It is the only source of requirements. If it conflicts with anything else, follow `TASK.md`.
- This repository. Nothing else.

## How to work
- Prefer a simple, boring stack. Use what `TASK.md` names; otherwise TypeScript on Node with as few dependencies as possible.
- Make it runnable with one command, documented in README.md.
- Fake what is expensive or slow to make real (external APIs, auth, payments) behind a clear seam, and say so in the README.
- Add a few tests for the core logic. Run them before you finish.
- Keep the change focused. Don't scaffold features the task doesn't ask for.

## Your shell
- Your Bash commands run in a sandbox: they can write only inside this repository and a temp folder, and reach only the npm registry. Create and change files with your editing tools, not shell redirects. Run each command on its own: a command that also writes a file is refused. If an install or command is blocked, say so in your report instead of working around it.

## Commits
- Commit once after each step of `## Build` in `TASK.md`: `git add` the files, then `git commit -m "step N: <what you did>"` as its own command. N is the step's number; keep the message to one line.
- A reviewer reads the commits in order, so each one should hold just its step.
- Commit the README update last, as `docs: update README`.
- Never push, amend, rebase or change git's config.

## Don't
- Don't edit `.github/`, `CLAUDE.md` or `TASK.md`.
- Don't add secrets, keys or tokens to any file. Use environment variables and document them in `.env.example`.
- Don't commit `build-report.json`.

## Before you finish
Update README.md. Keep the three sections and be honest:
- **What works**: what the owner can try right now, and how.
- **What's faked**: everything stubbed, hard-coded or mocked.
- **Next steps**: the 3–5 most useful things to build next.

Then write `build-report.json` at the repository root with your Write tool, and don't commit it. Its PR fields become the pull request description, which a reviewer reads before the code: write them for that reader, plainly and briefly. `notes` is only for the owner and is never shown in the PR. Plain text only: no links, images or HTML.

```json
{
  "summary": "What you built and for whom, in 1–3 sentences (≤ 600 characters).",
  "howItWorks": "The design: the main parts and how they fit, and why you chose it (≤ 1,500 characters).",
  "tryIt": ["the commands to install and run it, one per item (1–5)"],
  "tests": [{ "command": "npm test", "passed": 12, "failed": 0, "note": "what they cover (≤ 200)" }],
  "deviations": ["where you departed from TASK.md, and why (≤ 6, ≤ 200 each)"],
  "gaps": ["what is missing or known to be broken (≤ 6, ≤ 200 each)"],
  "notes": "For the owner: commands that were blocked, what you tried and dropped, anything odd (≤ 2,000)."
}
```

Report test counts as you saw them, including failures.
