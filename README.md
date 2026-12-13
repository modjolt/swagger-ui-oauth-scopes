# Swagger UI: required OAuth scopes on every operation

> **Official ModJolt catalog mod.**

Each operation in [Swagger UI](https://github.com/swagger-api/swagger-ui) **v5.36.0** shows the OAuth scopes it requires, next to the padlock: `petstore_auth: write:pets read:pets`.

![Swagger UI operation list with the required scopes shown as chips next to each padlock](images/operations.png)

## Try this mod

**Where it works** (ModJolt 0.4.0-rc.2, adding this mod as someone else's code):

| System | This mod | How we know |
|---|---|---|
| macOS (Apple silicon) | Not supported in 0.4.0-rc.2 | Its checks drive a browser, and on macOS ModJolt starts no browser for someone else's code. After your approval the import stops with the reason; `modjolt abort` leaves the mod out. |
| Linux | Known issue | In a Debian 13 VM, `npm ci` (npm 10.9) says Swagger UI v5.36.0's own lock file is out of sync, so it stops before the mod. |

Build notes: Node.js 22. Builds the app before its checks. Same Swagger UI v5.36.0 whose `npm ci` failed in the Debian 13 VM for example-placeholders; its build uses BSD `sed -i ""` (not exercised on Linux).

For Linux: paste this into Claude Code on a Linux machine. Expect it to stop: in a Debian 13 VM, `npm ci` (npm 10.9) says Swagger UI v5.36.0's own lock file is out of sync, so it stops before the mod. Browser checks of someone else's mods are verified on Linux only in the maintainers' virtual machines. On a Mac it stops after your approval (see above).

```text
Give me swagger-api/swagger-ui with this exact mod: https://github.com/modjolt/swagger-ui-oauth-scopes/tree/0c17f533df26501ca453d0cf61cc848d6de7287b/oauth-scopes and nothing else. If ModJolt is not installed, get it only from its official release https://github.com/modjolt/modjolt/releases/tag/v0.4.0-rc.2 and, before installing, verify the release and asset attestations with gh and check that the archive's SHA-256 is 09773da947a08d640c4d4aff7e0b2ada770cc4765cc15750557ea306b13207db. Use a fresh copy of the Swagger UI version the mod names. Show me what the mods change and stop for my own approval before any third-party code runs. Then open the working app. Stop if any verification fails.
```

This link is pinned to one exact version (commit `0c17f533df26501ca453d0cf61cc848d6de7287b`); this page can change, the pinned files can't.

**Before you paste it:**
- Check that the ModJolt link in it really is `github.com/modjolt/modjolt`. An attestation shows the file came from that release; it doesn't make the code safe.
- It needs Claude Code on macOS (Apple silicon) or Linux ([see PLATFORMS](https://github.com/modjolt/modjolt/blob/main/docs/PLATFORMS.md)), Node.js 22, git, the GitHub CLI (`gh`) signed in to any GitHub account (to verify the release), on Linux also bubblewrap and Chromium from the distribution (not a snap), and a few GB free ([full list](https://github.com/modjolt/modjolt/blob/main/docs/QUICKSTART.md)).
- Use a test setup: the customised app runs with your own rights, and undo restores code, not data.

**What it does and doesn't do:** Required scopes per security scheme, shown on each operation row, collapsed and expanded; alternatives are joined by "or" (`petstore_auth: write:pets or api_key`). Operations without security, or whose schemes have no scopes, render exactly as before, and the Authorize dialog is unchanged (checked against stock for OpenAPI 3.0 and Swagger 2.0). Scope names only: descriptions stay in the Authorize dialog. An API key required together with OAuth2 is not repeated in the row; the padlock still lists it. Not tested in Swagger Editor's pane or dark mode. Verified on v5.36.0 only. It changes your own local copy of Swagger UI, not a hosted Swagger UI or the swagger-ui-dist package. The upstream path is [swagger-ui#10571](https://github.com/swagger-api/swagger-ui/pull/10571); it answers [swagger-ui#5062](https://github.com/swagger-api/swagger-ui/issues/5062).

**[What it changes, its checks and evidence →](oauth-scopes/README.md)** · **Did it work for you? [Tell us](https://github.com/modjolt/modjolt/issues/new?template=it-worked.yml&title=Worked%3A%20modjolt/swagger-ui-oauth-scopes%20on%20%3Csystem%3E)** (two minutes, optional) · Problems with this mod: open an issue here (no tokens, private URLs or credentials). ModJolt itself: [its repository](https://github.com/modjolt/modjolt).

Made with [ModJolt](https://github.com/modjolt/modjolt): *Don't rebuild it. Make it yours.* Independent mod, not endorsed by the Swagger UI project or SmartBear; the code change follows Swagger UI's Apache-2.0 licence ([UPSTREAM-LICENSE](oauth-scopes/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

---

**This is a ModJolt mod:** one feature for your own copy of Swagger UI, with the checks that show it works and the exact version it was built on. [ModJolt](https://github.com/modjolt/modjolt) brings game-style modding to the open-source apps you use every day, powered by AI: create features, install and combine other people's mods, share your own, and keep them working as the app evolves.

**[More mods in the catalog →](https://github.com/modjolt/modjolt#the-catalog)** · **[Make your own →](https://github.com/modjolt/modjolt#what-would-you-change)** · *Make the feature. Keep the change.*
