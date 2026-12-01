# Coverage

Tested: 51 Jest tests. Logic: sends, add money, same-currency and cross-currency exchange at sample rates, opening accounts (name, currency, limit, duplicate), requests (validation, cancel, simulate paid, double-action blocked), mobile top-up (digits, provider, limits, balance, number never stored), notifications and mark-all-read, card limits, month totals, helper answers, virtual cards (validation, limit of 4, freeze, remove), favourites, payment filters, spending detail, card carousel dots follow the scroll position, sample assets (net worth, buy validation and effect), asset detail and buy screens, a purchase surviving a relaunch (units, balance, net worth, activity), and migration of saves made before assets existed (no extra allocation, no lost money), reset with confirmation (Keep leaves data, Confirm restores). Browser preview (?persist=1, localStorage) checked with a literal reload: buy, balances, holdings and activity survive; an old-shape save migrates; reset clears and stays cleared after reload. Screens: every main screen renders; flows for request money, mobile top-up (full number never shown), open account, notifications, analytics month picker, EUR to USD exchange, new virtual card, favourite star, payments filter menu, spending detail, and the Scan & Pay notice.
Checked visually (react-native-web render) at 390x844, 360x640 and 320x568, scrolled to the end, for accounts, request, top-up, notifications, analytics, home, payments: content clears the bottom bar, no overflow.

Not tested: native Android runtime (APK is built, never installed or launched), iOS, other browsers, font scaling, screen reader.
All rates, names and figures are invented sample data. No bank, card, operator, camera, exchange or payment service is contacted.
Not available, with a visible notice: Scan & Pay, scan button, Add to Apple Wallet. Not tested on a device: all native behaviour.

Layout check (browser preview, scrolled to the end): 16 screens at 320 and 390 wide have at least 50 px of free space above the bottom navigation and no unintended horizontal overflow (the Account, Asset, Analytics charts now fit at 320). Not checked: other widths, font scaling, a device.

Accessibility and text size (browser preview only): every button, chip and field on 22 screens has an accessible name. With text scaled to 200% (emulated by doubling font sizes) I checked 10 screens for clipped or overflowing text and fixed Home quick actions, the card header chip and the price chips. In the preview, Tab moves from an amount field to the action button and Enter activates it (checked on Buy). Not tested: a screen reader, the OS font scale on a device, iOS, other browsers. Pressing Enter inside an amount field does not submit; use Tab then Enter. Home quick actions reflow to two rows at large text (browser emulation only).

## Security notes (source review, not an assurance)

- No network calls, eval, WebView, embedded secrets or logging of user data in `src` (checked by search). The unused INTERNET permission was removed from the Android manifest; the built APK has no requested permissions of its own.
- `allowBackup` is false and cleartext traffic is off in the built APK.
- Sample sign-in keeps only a display name on the device. No password, card or bank data is collected or stored.
- Saved data lives in local storage on the device and is validated and migrated on load (older saves get empty holdings).
- `npm audit` reports 0 vulnerabilities for production dependencies.
- Not covered: native runtime behaviour, dynamic or penetration testing, release signing (the APK is debug-signed), dependency review beyond `npm audit`.

## Platform layer (added)
Implemented and tested (Jest 59 pass, tsc clean):
- TypeScript throughout.
- Redux Toolkit store (`src/redux.ts`): one slice holds the app data and every change is a dispatched `replace` action. The pure functions in logic.ts still compute each next state.
- SQLite persistence (`src/db.ts`, op-sqlite): real `account` and `tx` tables plus a `kv` table for the other fields, written in one transaction with rollback. Tested against Node's built-in SQLite in Jest, including rollback and a one-time read of the old AsyncStorage snapshot. The native module is packaged in the APK; it has not been run on a device.
- Payment gateway seam (`src/gateway.ts`): `PaymentGateway` interface plus a local `TestGateway` (no network, no card data): approves, declines amounts ending in .13, limit €5,000, idempotent. Add money goes through it and the screen says so.
Not built: React Navigation (custom navigation), Firebase, a real payment provider, FCM push, local notifications, tablet layout, smartwatch, store signing and listing.
