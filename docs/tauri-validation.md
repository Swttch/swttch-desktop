# Tauri validation record

Initial validation: 2026-11-28, reference `e69dfb0`, on macOS Apple silicon. The initial sections record development builds; dated production-release evidence follows below.

## Runtime boundary

The desktop-specific HTTP service, SQLite repositories, member vault, source synchronization, settings adapters, provider usage, PTY terminals, backend lifecycle and proxies are implemented in `src-tauri/src`. The React renderer is shared between the browser and Tauri. The existing plugin backend and chat WebView are external dependencies, packaged with a standalone Node executable. The old desktop Node service and Electron shell remain available only as compatibility references and test fixtures.

## Automated evidence

`test/contracts` runs black-box requests against both the retained Node reference and the compiled Rust host. Each fixture has a temporary database, an offline member/provider endpoint and an authenticated fake plugin backend. It covers valid writes and reads, original and future fields, restarts, schema upgrades, source-file changes, scopes, denial paths, streaming, real local PTYs and process ownership. Package and tunnel operations verify delegation; they do not install global packages or expose a public tunnel during tests.

The `test/*.test.cjs` reference suites continue to verify shared renderer behavior and preserve the original implementation as a baseline. Those tests alone do not verify Rust. The message-count default expectation in one reference suite was explicitly refreshed for current upstream settings; other reference scenarios were retained. The ledger associates backend suites with corresponding Rust contracts and shared renderer suites with their unchanged implementation plus host/UI checks. It is a coverage index, not a claim that every reference unit test executes Rust internally.

Test-first changes include host access boundaries, persistence and recovery, session synchronization and rename, live events, proxy shutdown, immediate new-session saving, member validation, headless selection, chat selection, post-logout selection rejection, GUI executable discovery, raw status-less native catalogs, numeric setting descriptions, unrelated catalog-error isolation and production entry-point selection. The initial guard had three tests added after implementation. Additional image/drop bridge VM cases, remaining API coverage and delegated package/email recovery cases were also added after implementation. No retrospective TDD claim is made for those cases.

Final local checks: 213 reference tests, 270 contract cases (combined reference/Rust cases), and one Rust native-drop unit test passed. Renderer TypeScript/production build and Clippy across all targets with the desktop feature passed. The macOS debug app bundle was rebuilt after the final catalog/UI fixes.

## Observed native and browser workflows

The following were observed in the real macOS Tauri app using a copy of the existing SQLite database and encrypted member vault, rather than migrating the live database:

- Saved member login, existing conversation restoration and a new project selected through the OS directory picker.
- A new real Claude CLI conversation returned `TAURI_PORT_OK`; a later build with a restricted GUI PATH returned `TAURI_FINAL_OK` through the framed WebSocket relay.
- Normal start launched the bundled Tauri app. The final native settings UI displayed the real 10–1000 range, saved message count 30 and changed the loading budget from 200 to 300. Chrome on the same Rust service read that value and displayed the actual installed editor catalog. OS-home and app data were isolated for those writes; actual long-transcript window effects were not re-measured.
- Native file and folder attachment pickers opened and their selected items appeared in the existing chat composer.
- A Rust PTY returned `TAURI_PTY_OK`; nested horizontal and vertical splits kept three panels mounted.
- Quit cancellation retained the app; confirmed quit stopped the owned backend. Restart restored chat tabs, the nested layout and terminals.
- A second native launch exited without starting another HTTP host. The existing app remained available.
- The relocated `.app` ran with developer Node and Homebrew removed from PATH and returned `TAURI_STANDALONE_OK`. Its bundled Node links only system libraries. The bundle requires macOS 13.5 or later because of that Node binary.
- A native app reusing a separately owned chat backend left that backend running on quit. Stopping its original owner closed it.
- Chrome opened the same Rust service, restored nested panels, created a real CLI chat returning `TAURI_BROWSER_OK`, and restored its transcript on reload.
- A browser-triggered directory selection ran the isolated native helper and returned the selected directory through the Rust HTTP API.

Local raw build/test logs and sanitized observations are kept under the Git-excluded `ignore/tauri-evidence`. No credentials or copies of user data belong in this public record.

## Remaining platform checks

Actual Finder-to-WebView drag delivery has not been established by computer automation. Rust path/image-byte handling and routing to the correct chat frame are covered by automated tests; native OS drop delivery still needs a manual check. IME composition, OS notification permission delivery and signed installation are not established by these tests.

Windows and Linux native builds, packaging and full workflows have not been run on those operating systems. Their ledger entries remain pending. `migration-check` retains the all-platform gate; an explicit `--platform=darwin` checks every shared requirement plus macOS acceptance without claiming Windows/Linux validation. No platform option can exclude a shared gap.

## 2026-12-01 headless continuation and early access release preparation

No user desktop interaction or Windows laptop access was used. The Linux resource-preparation failure was reproduced and fixed by native-build prehooks; Linux arm64 compiled and produced a debug `.deb` in a container capped at two CPUs / 3 GiB. The previous native-drop Rust unit also passed on Linux. This establishes native build/package evidence, not completion of the full interactive Linux acceptance area.

The current upstream 0.39.1 settings inventory added the native `promptSuggestionEnabled` setting and two IDE commit-window preferences. The existing drift tests failed first. Desktop now exposes the native prompt toggle with the existing scoped provider API and classifies the IDE-only commit-window keys explicitly; all 213 reference tests pass again. The 275 shared contracts, six Rust units and Clippy with desktop targets passed. New updater tests cover stable official release/digest selection, numeric version order, bounded atomic installation, corrupt archive preservation and rejected-version selection. Updater tests were written before implementation; archive and rollback helper tests directly exercise filesystem behavior. The production packaging command regression was added after its implementation.

Packaged runtimes automatically check the latest stable official standalone plugin release, verify the published SHA-256, and retain fallback behavior. Running sessions are not restarted. This is separate from updating a JetBrains IDE installation. Interactive OS drag-and-drop and complete Windows/Linux native workflows remain pending; the all-platform acceptance gate is not reported as passed. The initial release is explicitly early access and has no Developer ID notarization.

The optimized macOS bundle (184.01 MiB) was built without screen interaction, packaged as a 62 MB ZIP, and checked with `codesign --verify --deep --strict`. An initially invalid resource seal was caught before publication and corrected by ad-hoc sealing the app; this does not provide Developer ID trust or Apple notarization. The actual Rust host inside the optimized `.app` passed all 275 shared contracts. The local older Rust toolchain needed `CARGO_PROFILE_RELEASE_BUILD_OVERRIDE_DEBUG=1` to avoid the known macOS 27 stripped-proc-macro LINKEDIT alignment issue; system tools and trust settings were not changed.

Fresh GitHub runners exposed an undeclared direct test dependency and missing renderer preparation before reference tests; the dependency and test lifecycle now include them. Windows then exposed a literal POSIX separator in the retained Node reference host and asynchronous ConPTY shutdown before temporary project cleanup. The host now uses the platform separator; the terminal shutdown regression failed first and then passed after awaiting shell exit, with a bounded forced-stop fallback. Windows ACL tests preserve private-file checks without relying on Unix mode bits. The onboarding test waits for the actual workspace condition rather than assuming one 20ms scheduling turn. Reference fingerprint changes and previous hashes are explicitly retained in the migration ledger.

The Windows runner's first contract attempt exposed an early Rust startup failure across all API scenarios, rather than individual API failures. A native startup probe now reports the underlying stderr before the contract suite; compilation and bounded test execution are separate CI steps. A new data-directory regression reproduced URI-special-character failure before implementation. SQLite connection strings now use an encoded opaque path, retaining Windows drive letters and literal URI characters while reopening the same persisted settings. Seven Rust units and 277 local shared contracts passed after the fix. LF checkout attributes preserve the existing byte fingerprints on Windows. This fix remains branch work until a new release artifact is built and verified; the published 0.1.0 macOS/Linux artifacts are not silently replaced.

The startup probe confirmed the Windows failure: SeaORM rejected the raw `sqlite://C:\...` connection URL. The encoded opaque URI addresses that failure. A separate regression confirmed that stopping during a pending readiness/update check left the start future active; backend/service shutdown now cancels active and queued starts and prevents a late child from being registered after stop. The foreign-server listener remains live in the cancellation test. Eight Rust units, all-target Clippy on macOS and 277 shared contracts passed after these fixes.

Windows release configuration now declares the GUI subsystem and background helpers retain the reference `windowsHide` behavior through `CREATE_NO_WINDOW`. The release packager verifies the actual main executable's PE subsystem before accepting an installer. These are build/platform configuration corrections, not a claimed test-first or visually observed Windows workflow. Native visual acceptance remains pending.

After the Windows database fix, the HTTP/security contracts started passing. Remaining failures came from Unix shebang-only test helpers and POSIX signal assumptions. Fixtures now use native Windows shims that preserve argv and real PTY handles, and Windows test teardown stops the owned process tree. POSIX graceful-signal assertions remain intact; Windows checks actual owned PID termination. No behavioral scenario is removed. The fixture helpers are development/test files and are not bundled with the app.

The Windows standalone Node archive name now follows the official `win` distribution name while the application platform remains `win32`. The new platform download regression failed on the Windows filename before implementation, then passed for Windows/macOS/Linux; an additional checksum rejection case was added afterward. Version 0.1.1 packages these startup and platform fixes as a new immutable release rather than replacing 0.1.0.

A later Windows run passed both CLI rename cases after accepting standards-compliant cursor/device replies, but its in-process retained Node reference kept a ConPTY worker alive. That fixture now runs the reference host in a separate process and requires its normal graceful-stop exit, matching `src/host.cjs`; no Rust process leak is hidden by this change. The Windows owned-backend case also exposed a closed-port connect taking longer than the HTTP deadline. Startup now probes TCP separately, starts only after connection refusal, and continues to reject occupied/unresponsive foreign services. The failing Windows lifecycle case is retained; local focused contracts and all eight Rust units pass after the correction. Hosted re-verification is still required.

The 0.1.1 Linux DEB from run 46501258635 passed actual installation and native startup under an isolated virtual display in run 46503243306. Its packaged renderer and authenticated bootstrap creation endpoint responded while the native app stayed running. This is installation/startup evidence, not complete interactive Linux acceptance or native drop evidence. No user desktop or personal Windows machine was used.

All Windows product-reference fixtures now use the retained host's separate-process lifecycle, including natural PTY exit and restoration. The same process-based mode was exercised locally for every product case: all 281 shared contracts passed. This retains the requirement that the reference executable completes graceful shutdown with exit code zero; the reference CLI explicitly exits after stopping its host. Rust remains independently tested as its compiled native process.

Windows run 46504641499 completed 280 of 281 contracts; the remaining Rust terminal case timed out waiting for exit. The portable-pty Windows source enables inherited-cursor negotiation, whereas the Node reference uses the default ConPTY cursor mode. The headless terminal client now answers the initial cursor query before sending its command, as xterm does in the app, and keeps the existing pre-subscription command/replay assertions. Pending-output diagnostics distinguish negotiation failure from an output-drain failure. This is a fixture correction under hosted verification; no terminal implementation change or Windows success is claimed yet.

The Windows PTY diagnostic confirmed a product bug: inherited-cursor negotiation completed and CMD printed the Unicode command/output and exited, but no final exit packet arrived. The terminal waited for its output reader before closing ConPTY, whose output pipe remains open while the console handle is alive. Version 0.1.2 closes the owned Windows pseudo-console after child exit while the reader drains concurrently, then emits the final exit packet. macOS retains its previous drain ordering. Local 281 contracts, eight units and all-target desktop Clippy passed; Windows verification is pending. The existing 0.1.1 assets remain immutable.

The stricter installed-runtime probe now requires the packaged Node/plugin backend to answer `/version`, in addition to the actual native app and renderer. A fresh headless Linux runner exposed missing session/accessibility bus startup before the application setup callback; the hosted virtual desktop now runs in its own DBus session with the accessibility bus package. The initial native startup deadline allows a cold virtual desktop, while backend startup remains separately bounded. This does not change app code or claim a successful stricter probe yet.

## 0.1.2 automated release result — 2026-12-01

The immutable release source is `facc7be`. Both [Windows](https://github.com/Swttch/swttch-desktop/actions/runs/46508120645) and [Linux](https://github.com/Swttch/swttch-desktop/actions/runs/46508125202) passed 213 retained reference tests, 281 shared contracts, eight Rust units, optimized native packaging, and a packaged-runtime probe reporting plugin backend 0.39.1. The Windows probe was later found to select `swttch-desktop-host.exe`, not the GUI; its result does not establish Windows GUI startup. Linux did launch the installed GUI. The Windows terminal case now observes its final Unicode output and exit event. The Linux virtual desktop uses an isolated DBus session.

The macOS optimized `.app` passed 281 contracts using its actual bundled Rust host, all eight local Rust units, desktop-feature Clippy, strict ad-hoc code sealing, and actual bundled Node/plugin backend startup in an isolated temporary profile without a user-screen interaction. The official online plugin runtime update was separately exercised earlier; it is distinct from bundled-runtime startup.

The final migration inventory still reports exactly three pending acceptance areas: actual native OS drop, complete Windows native workflow, and complete Linux native workflow. The installation/startup checks above do not replace those observations. No all-platform final cutover or trusted publisher signing/notarization is claimed. The public downloads are explicitly early access. The additional Windows landing-rendering test was added after its existing UI implementation, not labeled as test-first development.


## Native acceptance audit, 2026-12-08

The earlier Windows installer probe selected the first non-uninstaller executable and therefore launched the headless host. That claim is withdrawn as GUI evidence. The probe now requires the exact `swttch-desktop.exe` executable; a regression test rejects a sidecar-only installation.

Disposable hosted WebDriver run [48006899568](https://github.com/Swttch/swttch-desktop/actions/runs/48006899568) exercised the installed Linux GUI, email sign-in against a local auth fixture, invalid file rejection, actual GTK/Xdnd folder drop with a Unicode/space/ampersand path, project creation and chat WebView loading. This is not yet complete chat acceptance: the snapshot initially shows a disabled composer.

The same run launched the real Windows GUI and reproduced a bundled Node 24.3.0 `EISDIR` failure. Its `bundled-node-paths.json` proves the ordinary entry path resolves successfully while `\\?\C:\...` fails. Candidate 0.1.3 normalizes subprocess resource paths with `dunce::simplified`. The settings startup regression also exposed an unauthorized legacy-settings initialization before sign-in; migration now runs after an active account is established without relaxing backend authorization. Settings/installer/runner/onboarding focused tests passed 21 cases. Local full reference tests encounter newer parent plugin settings absent from the pinned release source; hosted release tests use the actual production parent revision.

Full Windows/Linux workflows, native picker, chat attachments, CLI tools, terminal, split layout, settings and quit/restart acceptance remain pending until their actual UI results are recorded. Local authentication/model endpoints are deterministic external-service fixtures, not evidence of production OAuth or a paid model request. No personal desktop or Windows laptop is used.
