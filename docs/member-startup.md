# Account startup

Swttch starts with a logo-only splash. It checks saved member sessions and loads device settings while the logo shimmers. Both initialization and a minimum two-second display must finish before the next screen appears. The splash runs once per renderer mount, not when adding, switching, or removing accounts. An initialization error reveals recovery controls after the minimum delay.

A valid saved session goes directly to the workspace. Otherwise the local React frontend displays email/password sign-in, signup, email verification, and password-reset requests. Google/GitHub authentication uses the existing browser device flow. Reset links open the central password-reset page; the user returns to the app to sign in.

The local Node service forwards only allowlisted email authentication actions to the central HTTPS API. Session creation, password hashing, email verification, delivery, and rate limits stay on the central service. Local mutations require the existing client session and CSRF token. Passwords and verification codes are not persisted locally. Successful email and browser sign-ins share profile validation, entitlement checks, license linking, and the encrypted local session vault; the renderer never receives the central session token.

Only the successful post-sign-in link result mentions a former JetBrains Allround license. Other account surfaces assume new users.

The exit moves the central logo to the measured form-header logo position while fading the canvas. The destination logo stays hidden until the shared-element flight completes. Reduced-motion preferences replace spatial motion with a short fade. The shimmer pauses while the document is hidden.

Three locally bundled Unsplash photographs are selected randomly once per renderer load and remain stable across sign-in, signup, and verification screens. Their attribution and source links are recorded in assets/auth/README.md.

## Verification

Behavior tests cover the two-second minimum, slow initialization, saved-session bypass, new-user copy, post-login license notices, central password-session storage, verification gating, action allowlisting, and local CSRF enforcement. UI review covers the splash, automatic sign-in reveal, signup, and recovery navigation. Production password signup requires a real email verification flow and is not established by the isolated fixture.
