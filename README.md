# Swagger UI: required OAuth scopes on every operation

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by the Swagger UI project or SmartBear.

![Swagger UI operation list with the required scopes shown as chips next to each padlock](images/operations.png)

Each operation in [Swagger UI](https://github.com/swagger-api/swagger-ui) **v5.36.0** shows the OAuth scopes it requires, next to the padlock: `petstore_auth: write:pets read:pets`.

**Asked for in** [swagger-ui #5062](https://github.com/swagger-api/swagger-ui/issues/5062) ([our answer](https://github.com/swagger-api/swagger-ui/issues/5062#issuecomment-7654951443)).

## Install

**Runs on macOS.** Its checks need a browser, so they do not run on a Mac: ModJolt adds the mod and marks it NOT CHECKED ON THIS MAC. On Linux there is a known issue: in a Debian 13 VM, `npm ci` (npm 10.9) says Swagger UI v5.36.0's own lock file is out of sync, so it stops before the mod.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me swagger-api/swagger-ui with this exact mod: https://github.com/modjolt/swagger-ui-oauth-scopes/tree/0c17f533df26501ca453d0cf61cc848d6de7287b/oauth-scopes and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the swagger-ui version the mod names. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `0c17f533df26501ca453d0cf61cc848d6de7287b`.

## What it does and does not do

Required scopes per security scheme, shown on each operation row, collapsed and expanded; alternatives are joined by "or" (`petstore_auth: write:pets or api_key`). Operations without security, or whose schemes have no scopes, render exactly as before, and the Authorize dialog is unchanged (checked against stock for OpenAPI 3.0 and Swagger 2.0). Scope names only: descriptions stay in the Authorize dialog. An API key required together with OAuth2 is not repeated in the row; the padlock still lists it. Not tested in Swagger Editor's pane or dark mode. Verified on v5.36.0 only. It changes your own local copy of Swagger UI, not a hosted Swagger UI or the swagger-ui-dist package. The upstream path is [swagger-ui#10571](https://github.com/swagger-api/swagger-ui/pull/10571); it answers [swagger-ui#5062](https://github.com/swagger-api/swagger-ui/issues/5062).

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. Installed, built and the feature tried on a Mac, 2026-12-15, with ModJolt 0.4.0-rc.6. | Its checks need a browser and do not run on a Mac when you add the mod. They passed on the maintainers' Mac when the mod was saved, 2026-12-12. Code: Swagger UI v5.36.0, mod tree `0c17f533df26501ca453d0cf61cc848d6de7287b`. Evidence: `oauth-scopes/images/operations.png` in that tree. Checks: `scopes-shown` and `stock-unchanged`. |
| Linux | Known issue: in a Debian 13 VM, `npm ci` (npm 10.9) says Swagger UI v5.36.0's own lock file is out of sync, so it stops before the mod. | Not recorded. |

Checked with Node.js 22. Builds the app before its checks. Same Swagger UI v5.36.0 whose `npm ci` failed in the Debian 13 VM for example-placeholders; its build uses BSD `sed -i ""` (not exercised on Linux).

## Licence

Independent mod, not endorsed by the Swagger UI project or SmartBear; the code change follows Swagger UI's Apache-2.0 licence ([UPSTREAM-LICENSE](oauth-scopes/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->
