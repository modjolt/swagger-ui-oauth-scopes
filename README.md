# Swagger UI: required OAuth scopes on every operation

> **Official ModJolt catalog mod.**

Each operation in [Swagger UI](https://github.com/swagger-api/swagger-ui) **v5.36.0** shows the OAuth scopes it requires, next to the padlock: `petstore_auth: write:pets read:pets`.

![Swagger UI operation list with the required scopes shown as chips next to each padlock](images/operations.png)

## Try this mod

Paste this into Claude Code on your Mac:

```text
Give me swagger-api/swagger-ui with this exact mod: https://github.com/modjolt/swagger-ui-oauth-scopes/tree/0c17f533df26501ca453d0cf61cc848d6de7287b/oauth-scopes and nothing else. If ModJolt is not installed, get it only from its official release https://github.com/modjolt/modjolt/releases/tag/v0.3.0-rc.23 and, before installing, verify the release and asset attestations with gh and check that the archive's SHA-256 is d61b5f0a4ea73868d3a0e43f57cf1e1f7023357aa31bf9c51152476cabd07a4c. Use a fresh copy of the Swagger UI version the mod names. Show me what the mods change and stop for my own approval before any third-party code runs. Then open the working app. Stop if any verification fails.
```

This link is pinned to one exact version (commit `0c17f533df26501ca453d0cf61cc848d6de7287b`); this page can change, the pinned files can't.

**Before you paste it:**
- Check that the ModJolt link in it really is `github.com/modjolt/modjolt`. An attestation shows the file came from that release; it doesn't make the code safe.
- It needs Claude Code on an Apple-silicon Mac, Node.js 22, git, the GitHub CLI (`gh`) signed in to any GitHub account (to verify the release), Google Chrome and a few GB free ([full list](https://github.com/modjolt/modjolt/blob/main/docs/QUICKSTART.md)).
- Use a test setup: the customised app runs with your own rights, and undo restores code, not data.

**What it does and doesn't do:** Required scopes per security scheme, shown on each operation row, collapsed and expanded; alternatives are joined by "or" (`petstore_auth: write:pets or api_key`). Operations without security, or whose schemes have no scopes, render exactly as before, and the Authorize dialog is unchanged (checked against stock for OpenAPI 3.0 and Swagger 2.0). Scope names only: descriptions stay in the Authorize dialog. An API key required together with OAuth2 is not repeated in the row; the padlock still lists it. Not tested in Swagger Editor's pane or dark mode. Verified on v5.36.0 only. It changes your own local copy of Swagger UI, not a hosted Swagger UI or the swagger-ui-dist package. The upstream path is [swagger-ui#10571](https://github.com/swagger-api/swagger-ui/pull/10571); it answers [swagger-ui#5062](https://github.com/swagger-api/swagger-ui/issues/5062).

**[What it changes, its checks and evidence →](oauth-scopes/README.md)** · Problems with this mod: open an issue here (no tokens, private URLs or credentials). ModJolt itself: [its repository](https://github.com/modjolt/modjolt).

Made with [ModJolt](https://github.com/modjolt/modjolt): *Don't rebuild it. Make it yours.* Independent mod, not endorsed by the Swagger UI project or SmartBear; the code change follows Swagger UI's Apache-2.0 licence ([UPSTREAM-LICENSE](oauth-scopes/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

---

**This is a ModJolt mod:** one feature for your own copy of Swagger UI, with the checks that show it works and the exact version it was built on. [ModJolt](https://github.com/modjolt/modjolt) brings game-style modding to the open-source apps you use every day, powered by AI: create features, install and combine other people's mods, share your own, and keep them working as the app evolves.

**[More mods in the catalog →](https://github.com/modjolt/modjolt#the-catalog)** · **[Make your own →](https://github.com/modjolt/modjolt#what-would-you-change)** · *Make the feature. Keep the change.*
