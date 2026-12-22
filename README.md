# 碳信用 · Carbon Credit · Kredit Karbon

A free, offline, trilingual (中文 / English / Malay) PWA that explains what a carbon credit is (1 credit = 1 tCO₂e) and estimates how much CO₂ a tree stores.

Live: https://stanleywoosweeleong.github.io/CarbonCredit/

## What is in it

- **Basics**: 1 credit = 1 tCO₂e; what the e means; a tree is not a credit; the two steps (carbon stored, then × 44/12) with the 0.5 t C → 1.8335 t CO₂ example; why stored CO₂ is not tradable credits (Verra buffer of at least 12%); the 8 steps from trees to credits; the data a professional calculation needs and how the app handles each.
- **Tree carbon**: all inputs together at the top (tree type with its wood density, girth or diameter at 1.3 m, optional height, age, number of trees, acres). Shows CO₂ per tree, per block and per acre, average per year, and each step of the calculation. Drawn how-to for girth (1.3 m, above buttresses) and height (stick method). Loud messages for unreadable numbers, missing inputs and diameters outside 5–212 cm.
- **Tree register** (Verra VM0047 census route, in our own words): six tap-button eligibility questions with a fits / doesn't fit verdict and reasons; GPS register of every planted tree (number for a tag, type, year planted, position and accuracy, dot map with the 10 m ring); a yearly check (alive / dead / can't find for every tree, girth and optional height for live trees; every tree measured up to 100 trees, random order above that); an estimate following VM0047 Eq. 24, 25, 29 and 33: N × (1 − M) × mean CO₂ per measured tree, growth since the first check, uncertainty deduction (90% half-width minus 10%, no credits above 100%), then the 12% minimum buffer, labelled as an upper estimate. Backup JSON, CSV export, restore. Stored only on the phone (`carboncredit-register-v1`).
- **Sources**: 12 references with what each is used for, and the wood density table.

## Calculation

- Diameter D (cm) = girth ÷ π when girth is entered.
- With height H (m): above-ground biomass (kg) = 0.0673 × (ρ D² H)^0.976 (Chave et al. 2014).
- Without height: AGB (kg) = ρ × exp(−1.499 + 2.148 ln D + 0.207 (ln D)² − 0.0281 (ln D)³) (Chave et al. 2005, moist forest).
- Roots = AGB × 0.325 (IPCC 2019 Refinement Table 4.4: tropical rainforest, Asia, planted, AGB ≤ 125 t/ha). Labelled as an estimate.
- Carbon = (AGB + roots) × 0.47 (IPCC 2006 Table 4.3; Thomas & Martin 2012). CO₂ = carbon × 44/12.
- Wood density ρ: species means from GWDD v.2 (Fischer et al. 2026, via BIOMASS 3.0.2). "Other / not sure" = 0.57, tropical Asia mean (Reyes et al. 1992). Palms are excluded.

## Standard features (same as Durian Leaf, PhotoSyn and the other recent apps)

- First launch: full-screen language picker; header button shows the current language (中文 / EN / BM).
- One header row: logo and name, then language, Aa text size (3 steps) and Share.
- Share box: offline QR code, WhatsApp share, copy link, install, Woo Brothers link; Open Graph image.
- Paper-white background, large dark text (base 17px), rectangular buttons, no dropdowns, no spinners, no placeholder text; dot is the decimal mark.
- Own manifest id `/CarbonCredit/`; icon is a drawn tree on a gold coin, no text.
- Service worker fetches fresh files on every open and keeps an offline copy; a "new version is ready" button appears after an update. Bump `CACHE` in `sw.js` and every `?v=` in `index.html` together.

## Files

`index.html`, `strings.js` (all text, tree list, references), `art.js` (drawings), `register.js` (tree register tab and its text), `app.js`, `style.css`, `sw.js`, `manifest.webmanifest`, `icons/`, `og-image.png`.

## Check

`npm i jsdom` somewhere, then `NODE_PATH=<that>/node_modules node tests/app.test.cjs`.
