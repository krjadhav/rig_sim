# Agent-agnostic instructions

## Development
- Use trunk-based development: commit directly to `main`, with no feature branch, PR, or review queue by default. Commit and push completed work to `origin` (`git push origin main`); this is standing authorization.
- Keep commits small, atomic, bisectable, and revertable. Split independent changes and use focused messages. Run relevant checks after each small change for fast feedback.
- If `main` breaks, fix it immediately or revert immediately if a safe fix is not ready, verify the recovery, and push it.
- When a branch is justified, keep it short-lived (hours, not days), fast-forward it into `main`, and delete it locally and remotely if pushed.
- Check status and fetch before integrating remote work. Preserve unrelated user edits; never force-push shared history or commit secrets.
- Do not update README.md and AGENT.md unless explicitly asked. By default write context to .local/. Delete unecessary context once the problem has been resolved to avoid context pollution. When it's ready to be deleted, request permission to delete.

## Versioning

- Use `MAJOR.MINOR.PATCH`: breaking changes, compatible features, and compatible fixes respectively. Keep `package.json` and `package-lock.json` synchronized with `npm version <version> --no-git-tag-version`. Documentation-only changes may retain the current version; recovery must not silently downgrade it.
- Start every commit subject, including docs and reverts, with `vMAJOR.MINOR.PATCH`, followed by the skill's conventional type, optional scope, and summary. Example: `v0.2.1 fix(viewer): handle empty results`. This overrides the git-commit skill's type-first format; keep the subject within 72 characters.
- Read the version from `package.json` and display it at the top right on every deployed screen, including loading/error states and narrow viewports. Verify the displayed version; do not equate a push with a verified deployment.


