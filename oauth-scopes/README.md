# swagger-api/swagger-ui: See which OAuth2 scopes each Swagger UI endpoint requires, next to its padlock

_In the author's words:_ Show required OAuth scopes on each endpoint (swagger-ui issue #5062 'Show required OAuth scopes on each endpoint': 'It would be great to know which individual scopes are required per endpoint'): each operation with security requirements shows the required scopes per security scheme as small labels (e.g. petstore_auth: write:pets, read:pets) next to the padlock in the operation summary; operations without security, and schemes without scopes (apiKey, http), render exactly as before; the Authorize dialog is unchanged. Works for OpenAPI 3 and Swagger 2.0.

## What it does

**Benefit:** in Swagger UI, every operation that needs OAuth2 (or OpenID Connect) scopes shows them **next to its padlock**, per security scheme, for example **petstore_auth:** `write:pets` `read:pets`. You no longer have to open the Authorize dialog, which lists *all* scopes of the API, to guess which ones one endpoint needs.

- One label group per scheme that lists scopes; each scope is a small chip. It stays visible when the operation is expanded.
- Alternatives (several security requirement objects, meaning "any one of these") are joined by *or*, e.g. **petstore_auth:** `write:pets` *or* **api_key**, so the row never suggests that OAuth2 is the only way in.
- Schemes required *together* with a scoped scheme (for example an API key on top of OAuth2) are not repeated in the row; the padlock dialog still lists them, as before.
- Operations without security, and operations whose schemes have no scopes (apiKey, http basic/bearer), render exactly as stock: no new element at all. The Authorize dialog and the padlock dialogs are unchanged.
- Works for OpenAPI 3.x (`components.securitySchemes`) and Swagger 2.0 (`securityDefinitions`), including security set once at the top level of the document.

Answers [swagger-api/swagger-ui#5062 "Show required OAuth scopes on each endpoint"](https://github.com/swagger-api/swagger-ui/issues/5062).

![After: required scopes next to each padlock (OpenAPI 3.0 test API); the no-security and apiKey-only rows are as stock](images/operations.png)

![An expanded operation keeps its scopes in the header row](images/expanded.png)

- **Verified on:** Swagger UI **v5.36.0** (commit `d157bfe09171`, released 2026-11-23, the latest release), macOS (darwin-arm64), **Node 22.22.1**. The repository's `.nvmrc` asks for Node 26.13; install (`npm ci`), build and tests all work on Node 22. This changes your own copy of Swagger UI (the copy you build or run with `npm run dev`), not a hosted Swagger UI or the `swagger-ui-dist` package you may already use.

**Checks** (headless Chrome against the built `swagger-ui-bundle.js`, a fixed test API given as OpenAPI 3.0 and as Swagger 2.0: one OAuth2 scheme with scopes, one apiKey scheme; an operation needing two scopes, one needing a different scope, one needing OAuth2 and the API key together, one accepting OAuth2 or the API key, one without security, one apiKey-only):

- `scopes-shown` (proof, fails without the mod): for both spec versions, collapsed and expanded, each OAuth2 operation shows exactly its required scopes per scheme next to the padlock (`petstore_auth: write:pets read:pets`, `petstore_auth: read:pets`, `petstore_auth: admin:pets`, `petstore_auth: write:pets or api_key`); every word is visible, not covered and inside the operation row; the padlock is still there; the no-security and apiKey-only rows show nothing extra.
- `stock-unchanged` (guard): the no-security and apiKey-only operations (collapsed and expanded), the Authorize dialog and two padlock dialogs are DOM-identical (`outerHTML`) to stock v5.36.0 for both spec versions (14 snapshots in `checks/stock-dom.json`, recorded from stock with `scopes.mjs record`, recorded twice and identical).
- The app's own tests (`modjolt test`): `jest` on the operation, operations and authorization-popup component tests, the auth plugin tests and the OpenAPI 3 auth selector tests: untouched v5.36.0 passes (8 suites, 51 tests, 2 skipped) and so does the mod (9 suites, 55 tests: the mod adds `test/unit/components/operation-security-scopes.jsx` with 4 tests). `eslint` is clean on the touched files (one warning that stock already has) and `stylelint` is clean on `_authorize.scss`.

**Limits**

- Only the scope *names* are shown; their descriptions stay in the Authorize dialog.
- An optional alternative (`{}`, "no authorization also works") is shown as *no auth*; Swagger UI itself already hides the padlock when `{}` is the only requirement.
- On a narrow page the chips wrap inside the row (at most 45% of the row's width); a very long scope list makes the row taller.
- Schemes required together with a scoped scheme are not named in the row (see above); open the padlock to see them.
- The build command used by the checks runs macOS `sed -i ""`; on Linux the check build needs `sed -i`.

## Get this feature

_No link to this mod has been added yet, so there is no request to paste. Its author adds one when they publish it (`modjolt export oauth-scopes --url <its GitHub address, pinned to a commit>`)._

## What changes

- `src/core/components/auth/operation-security-scopes.jsx`
- `src/core/components/operation-summary.jsx`
- `src/core/presets/base/plugins/core-components/index.js`
- `src/style/_authorize.scss`
- `test/unit/components/operation-security-scopes.jsx`

Flagged by the automatic screen (shown again before you approve):

- sign-in, permissions or secrets code (src/core/components/auth/operation-security-scopes.jsx, src/style/_authorize.scss)

## Compatibility and verification

| Field | Value |
|---|---|
| Upstream source | https://github.com/swagger-api/swagger-ui.git |
| Base / mod version | v5.36.0 (`d157bfe09171`) / mod `79a9b7e04c78` |
| Last tested | VERIFIED on v5.36.0 · darwin-arm64 · Node 22.22.1 (`.nvmrc` says 26.13; 22 works) · 2026-12-12 |
| Behavioral checks | `scopes-shown` (fail without the mod, pass with it); guards: `stock-unchanged` (must not change) |
| Application regression coverage | `modjolt test` run by the author on 2026-12-12: `jest` on the operation, operations, authorization-popup, auth plugin and OpenAPI 3 auth selector tests passes on untouched v5.36.0 (8 suites, 51 tests) and with the mod (9 suites, 55 tests), no failures added |
| Runtime | `modjolt use --link` gives you a command that runs the last verified copy |
| Permissions and trust | Someone else's code. Nothing of it runs before your own approval. Its checks, dependency install and build then run in the macOS sandbox: your home folder, other projects and drives closed, writes only inside the app copy, no network (the dependency download alone reaches package registries, with no install scripts). The app then runs with your own rights |
| Dependencies | none |

Author-reported evidence; your agent runs every check again on your copy before the mod is used. A passing check proves the behaviour it tests, not that the code is safe or bug-free. This is not a security certification.

## Make it yours

```text
Extend this mod with my idea: <your idea>. Keep oauth-scopes as a pinned parent, verify my new behavior independently and prepare my extension for sharing without publishing it yet.
```

## Update or remove

Ask your agent to update swagger-api/swagger-ui or remove this mod. An update carries the mod to the new release and checks it again; if it cannot be made green, your copy stays as it was. `modjolt undo` goes back one step. This covers the app's code only; data the app stored while the mod ran stays.

## Credits and license

- Swagger UI is made by SmartBear Software and the Swagger UI contributors (Apache-2.0). The request is #5062 by pacey (2018), with 98 thumbs-up.
- Prior work on the same request: [swagger-api/swagger-ui#10571](https://github.com/swagger-api/swagger-ui/pull/10571) "feat: add inline security scope display for API endpoints" by Jean-Marc Le Roux (JMLX42), open since 2025-09-14 and waiting for review, is the upstream path; if it (or another native display) is merged, this mod can be retired. This mod follows its design: scopes per scheme next to the padlock in the operation summary, requirement objects read as alternatives (OR) and the schemes inside one as required together (AND). It differs in keeping operations without scopes exactly as stock (no wrapper element, no scheme names on apiKey-only rows) and in not repeating unscoped schemes that are required together with a scoped one.
- radmike's `customJs` workaround in the issue thread (2025-12-13), based on #10571, does the same without rebuilding Swagger UI.
- Upstream: [swagger-api/swagger-ui](https://github.com/swagger-api/swagger-ui.git), Apache-2.0; its licence: [UPSTREAM-LICENSE](UPSTREAM-LICENSE); its NOTICE: [UPSTREAM-NOTICE](UPSTREAM-NOTICE) ("Copyright 2020-2021 SmartBear Software Inc."). The code change is a modification of swagger-api/swagger-ui and is shared under its licence; the modified files are listed under "What changes".
- This mod: ModJolt
- Independent mod, not endorsed by the swagger-api/swagger-ui project or SmartBear. Made with ModJolt (this line may be removed; licence notices stay).
