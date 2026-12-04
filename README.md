<p align="center"><img src="docs/showcase/velora-hero.jpg" alt="Velora app screens, design render" width="520"></p>

## Run the actual mobile app with Expo

```sh
npm ci
npm start
```

Open the QR code in Expo Go on iOS or Android, with a client compatible
with Expo SDK 58. The app loads the original fonts and uses Expo SQLite
for local data; this is the actual app, not the separate browser preview.
Expo Go and bare React Native installations have separate app storage.

For a non-device bundle check: `npm run export:expo` builds both mobile
bundles. The checked-in bare React Native files remain in place; their
original Metro command is available as `npm run start:bare`.

<p align="center"><sub>Design render built from the app's own screenshots.</sub></p>

# VELORA (milestone 1)

React Native app (0.88.1), English LTR, EUR. Based on the Behance project "VELORA - Finance App UI/UX Design". Not affiliated with its designers or any bank.

## Run
    npm install
    npm test
    npx tsc --noEmit -p .
    npm run lint
    cd android && ./gradlew assembleRelease     # signed with the debug keystore, not for stores
Screenshots come from a react-native-web render: `node preview/build.mjs`, `bash preview/shoot_all.sh`, `python3 tools/sheets.py`.

## Screens
Following the reference: onboarding (personalise your card with 3 colours, add to wallet), create account, home (balance card, quick actions, accounts), asset/account detail with candle chart, payments, analytics, cards, helper chat, bottom glass navigation with helper button.
Added by me (not visible in the reference): the welcome intro, send money, add money, a "More" page (about, reset, sign out), and these working features: Exchange between accounts (EUR, USD, GBP), a full Accounts list where you can open accounts, Request Money (create, cancel, mark as paid), Mobile Top Up (the phone number is never stored, only its last 3 digits go in the history line), a Notifications list built from your local activity with unread dots and mark-all-read, and an Analytics month picker (back up to 12 months, spending by category follows the month). The create-account form follows the reference's layout but has no password, Remember me, or Google/Apple/Facebook sign-in.
Still shown in the layout but not available (each shows a visible "not available in this build" notice when tapped): Scan & Pay and the search scan button (needs a camera and a payment network), Add to Apple Wallet (needs an Apple service).


Assets (reference's asset list and VELORA asset screen): Home shows the assets you hold (Bitcoin, Ether, Tether, XRP, USD Coin, Gemini dollar, names only, my own coloured letter icons), See All opens a market list including the VELORA token (VLRA), each asset opens a detail screen (candles with range chips, market cap, volume, supply) and Buy opens a purchase flow: pick a EUR account, enter EUR 5 to 5,000, units are computed at the listed price, the account is debited, the holding grows and net worth stays the same. There is no selling and no fees. In the browser preview, add ?persist=1 to keep data in localStorage across reloads (the app itself uses AsyncStorage). Reset data asks for confirmation first. Data saved by an earlier version (before assets) keeps its balances and starts with no holdings. Total balance on Home is the cash accounts plus asset value at listed prices.

Also working: new virtual card (max 4, freeze, remove), favourite star on accounts (favourites list first), payments menu (filter all / money in / money out / card only), and the analytics spending-detail screen (month total, categories, largest payment, payment list).

Web dashboard (milestone 2): built in `web/` (see web/README.md); offline file `web/velora-web-dashboard.html`.

Mobile: shown in the layout but not available (each shows a visible "not available in this build" notice when tapped): Scan & Pay and the search scan button, Add to Apple Wallet.

## What works
Send, add money and move-between-accounts validate input and change balances and transaction history. Card freeze, details reveal, online toggle, order and monthly limit change stored state. The helper answers four prepared questions with figures computed from the local data. State persists with AsyncStorage.

## Showcase

<p align="center">
<img src="docs/showcase/velora-series1.jpg" alt="Velora screen render" width="320">
<img src="docs/showcase/velora-series2.jpg" alt="Velora screen render" width="320">
</p>

See COVERAGE.md for what the automated tests cover.
