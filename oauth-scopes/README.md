<!-- modjolt:generated start -->

# swagger-api/swagger-ui: Show required OAuth scopes on each endpoint, next to the padlock, also on a…

**ModJolt**

A community mod. Not reviewed by ModJolt. Not endorsed by swagger-ui.

Show required OAuth scopes on each endpoint, next to the padlock, also on a narrow page (swagger-api/swagger-ui#5062)

No evidence has been approved.

## Use

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** There is no link to paste. The request appears when the mod is published. Until then this copy is the mod.

To run it yourself: approve it in your own terminal, then `modjolt use`.

Nothing from the mod runs until you approve it in your own terminal. ModJolt is tested with Node.js 20, 22 and 24.

## Share

Nothing is sent until you approve a publish plan in your own terminal. The repository would be under your GitHub account. The description would not call it an official ModJolt mod.

## Where it runs, and what was checked

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. The checks ran the app on the host. | Code: commit `d157bfe09171` (from tag `v5.36.0`), mod content `cd1bc17f4dc0`. Environment: macOS 27.3 (Apple silicon), on the host. Checks: scopes-shown passed, narrow-page passed, stock-unchanged passed. Date: 2026-12-17. ModJolt 0.4.0-rc.6. |
| Linux | Not recorded. | Not recorded. |

ModJolt has not reviewed this mod. The author's own verification is not assumed: ModJolt runs every check again on your machine when you import it. The checks ran with Node 22.22.1.

## What it does and does not do

It changes these files of swagger-api/swagger-ui at commit `d157bfe09171` (from tag `v5.36.0`):

- `src/core/components/auth/operation-security-scopes.jsx`
- `src/core/components/operation-summary.jsx`
- `src/core/presets/base/plugins/core-components/index.js`
- `src/style/_authorize.scss`
- `test/unit/components/operation-security-scopes.jsx`

| Check | What it shows | Command |
|---|---|---|
| `scopes-shown` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/scopes.mjs" shown` |
| `narrow-page` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/scopes.mjs" narrow` |
| `stock-unchanged` | guard: passed with and without the mod | `node "$MODJOLT_CHECKS/scopes.mjs" unchanged` |

The app's own tests: run by the author with this mod (`modjolt test`): the app's own tests pass with your mods.

Flagged by the automatic screen (shown again before you approve):

- sign-in, permissions or secrets code (src/core/components/auth/operation-security-scopes.jsx, src/style/_authorize.scss)

It does not touch your existing copies of swagger-ui or their data: your agent fetches a fresh copy. Undo restores code, not data the app stored while the mod ran. A check proves the behaviour it tests, not that the code is safe.

**Safety.** Someone else's code. Its checks, dependency install and build then run in the operating system's sandbox and with no network (the dependency download alone reaches package registries, and runs no scripts; the dependencies' install scripts, the app's own lifecycle scripts such as `prepare`, and builds then run sandboxed without network). The app then runs with your own rights.

## Licence

- Upstream: [swagger-api/swagger-ui](https://github.com/swagger-api/swagger-ui), Apache-2.0; its licence file: [UPSTREAM-LICENSE](UPSTREAM-LICENSE) (`LICENSE`). The change follows the upstream licence.
- This repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)), unless their creator says otherwise.
- This mod: ModJolt
- Independent of the swagger-api/swagger-ui project. Licence notices stay if the credit below is removed.

<!-- modjolt:generated end -->

Made with [ModJolt](https://github.com/modjolt/modjolt). This line may be removed. The licence notice stays.
