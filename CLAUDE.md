# Versioning

Every change to an application must update its version, in the same commit or PR as the change. Decide the level yourself and say which you chose and why:

- **Major** (2.0.0): the app looks or works differently across the board, or something people or other code rely on changes or is removed.
- **Minor** (1.3.0): a new feature, page or option.
- **Patch** (1.2.1): bug fixes and small tweaks.

When a change mixes levels, use the highest. Bump once per PR, not once per commit. Changes users never receive (CI, tests, docs) don't need a bump.

Use the project's own version source and tooling (for npm projects: `npm version <level> --no-git-tag-version`, which keeps the lockfile in step).

In this project the version lives in `package.json` only. The app reads it from there and shows it under Settings and help.
