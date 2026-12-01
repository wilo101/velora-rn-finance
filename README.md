<p align="center"><img src="docs/showcase/velora-hero.jpg" alt="Velora app screens, design render" width="520"></p>

<p align="center"><sub>Design render built from the app's own screenshots. All data shown is sample data.</sub></p>

# VELORA (mobile study build, milestone 1)

React Native app (0.88.1), English LTR, EUR. A private study of the Behance project "VELORA - Finance App UI/UX Design". Not affiliated with its designers or any bank. Everything is a local simulation on one device: no bank, card, payment, exchange or AI service. All numbers are sample data.

## Run
    npm install
    npm test
    npx tsc --noEmit -p .
    npm run lint
    cd android && ./gradlew assembleRelease     # signed with the debug keystore, not for stores
Screenshots come from a react-native-web render: `node preview/build.mjs`, `bash preview/shoot_all.sh`, `python3 tools/sheets.py`.

## Screens
Following the reference: onboarding (personalise your card with 3 colours, add to wallet), create account, home (balance card, quick actions, accounts), asset/account detail with candle chart, payments, analytics, cards, helper chat, bottom glass navigation with helper button.
Added by me (not visible in the reference): the welcome intro, send money, add money, a "More" page (about, reset, sign out), and these working local simulations: Exchange between accounts with invented sample rates (EUR, USD, GBP), a full Accounts list where you can open sample accounts, Request Money (create, cancel, "simulate: they paid"), Mobile Top Up (invented provider names, the phone number is never stored, only its last 3 digits go in the history line), a Notifications list built from your local activity with unread dots and mark-all-read, and an Analytics month picker (back up to 12 months, spending by category follows the month). The create-account form follows the reference's layout but has no password, Remember me, or Google/Apple/Facebook sign-in.
Still shown in the layout but not available (each shows a visible "not available in this study build" notice when tapped): Scan & Pay and the search scan button (needs a camera and a payment network), Add to Apple Wallet (needs an Apple service).

Per-account % changes on Home and Accounts are fixed sample values, not computed from activity. The second card in the Cards carousel is alternate artwork of the same sample card.

Sample assets (reference's asset list and VELORA asset screen): Home shows the assets you hold (Bitcoin, Ether, Tether, XRP, USD Coin, Gemini dollar, names only, my own coloured letter icons), See All opens a market list including the VELORA token (VLRA), each asset opens a detail screen (sample candles with range chips, market cap, volume, supply) and Buy opens a simulated purchase: pick a EUR account, enter EUR 5 to 5,000, units are computed at the sample price, the account is debited, the holding grows and net worth stays the same. Prices, changes and supply figures are invented. There is no selling, no fees, no real trading. In the browser preview, add ?persist=1 to keep data in localStorage across reloads (the app itself uses AsyncStorage). Reset sample data asks for confirmation first. Data saved by an earlier version (before assets) keeps its balances and starts with no holdings. Total balance on Home is the cash accounts plus asset value at sample prices.

Working on this device with sample data: new virtual card (sample, no real number; max 4, freeze, remove), favourite star on accounts (favourites list first), payments menu (filter all / money in / money out / card only), and the analytics spending-detail screen (month total, categories, largest payment, payment list).

Web dashboard (milestone 2): built in `web/` (see web/README.md); offline file `web/velora-web-dashboard.html`.

Mobile: shown in the layout but not available (each shows a visible "not available in this study build" notice when tapped): Scan & Pay and the search scan button, Add to Apple Wallet. Everything else listed above works with sample data.

## What works
Send, add money and move-between-accounts validate input and change balances and transaction history. Card freeze, details reveal, online toggle, order and monthly limit change stored state. The helper answers four prepared questions with figures computed from the local data. State persists with AsyncStorage.

## Not tested
Native Android runtime: the release APK built, but was never installed or launched, so startup and fonts on a device are unverified. No iOS build, no emulator or device, no store check, no font-scaling or accessibility audit. Layout was checked only in a desktop-browser render (react-native-web) at 390x844, 360x640 and 320x568, including scroll-to-end on the long screens and every screen added in this pass.

## Showcase

<p align="center">
<img src="docs/showcase/velora-series1.jpg" alt="Velora screen render" width="320">
<img src="docs/showcase/velora-series2.jpg" alt="Velora screen render" width="320">
</p>

### Tests and structure

<p align="center"><img src="docs/showcase/velora-evidence.jpg" alt="Velora source structure and automated test results" width="640"></p>

<sub>The test counts in the image come from a real run of this repo's test suite. See COVERAGE.md for what is and is not covered. Personal portfolio build, sample data only.</sub>
