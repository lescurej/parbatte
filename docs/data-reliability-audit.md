# Data reliability and duplication audit

Generated: 2026-07-13T12:30:02.299Z

This report lists datasets and records that look doubtful for reliability or likely duplication.
Counts are computed from `public/data` search/tile artifacts currently shipped by the app.

## Executive summary

### Locks (`locks-search.geojson`)
- Total locks: **3018**
- Generic name "Lock": **593**
- Operational status unverified: **589**
- Data quality inferred: **319**
- OSM-only without contacts: **1816**

Lock data quality breakdown:
- auto: 2023
- verified: 676
- inferred: 319

Lock operational status breakdown:
- active: 2429
- unverified: 589

### Facilities (`facilities-search.geojson`)
- Total facilities: **18147**
- Generic fallback names: **5985**
- Generic "Bridge": **5591**
- Generic "Facility": **391**
- Numeric-only names: **222**
- Bridges: **15354**

Facility type breakdown:
- bridge: 15354
- marina: 1972
- terminal: 821

### Milestones (`milestones-tiles/*.geojson`)
- Total milestones: **40321**
- Computed/interpolated: **30033**
- Missing waterway: **9600**

Milestone source breakdown:
- computed: 30033
- vnf: 7709
- osm: 2579

## Priority concerns

1. **Unverified unnamed locks** — large OSM-only set without registry contacts; usable for map position, weak for operations.
2. **Generic bridge/facility names** — thousands of fallback labels hide real identity and make search/noise heavy.
3. **Nearby duplicate records** — locks, bridges and PK markers still cluster after existing dedup passes.
4. **Inferred lock contacts** — VHF/phone copied from canal defaults may be wrong for a specific lock.
5. **Cross-source duplicates** — OSM + EuRIS/VNF pairs within 120 m suggest incomplete merge logic.
6. **Repeated named bridges** — same label on multiple ways, often road infrastructure rather than navigation obstacles.

# Locks

## Generic unnamed locks

Locks still named "Lock" without phone or VHF contact.

Total flagged: **593** · Samples below: **100**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| high | Lock | osm/node/1627585516 | source=osm; status=unverified; waterway=none | 46.89786, 5.03203 |
| high | Lock | osm/node/679695527 | source=osm; status=unverified; waterway=none | 45.65646, 9.48694 |
| high | Lock | osm/node/989349086 | source=osm; status=unverified; waterway=none | 50.33569, 3.02170 |
| high | Lock | osm/node/2051869072 | source=osm; status=unverified; waterway=none | 50.33485, 3.01441 |
| high | Lock | osm/node/9893375464 | source=osm; status=unverified; waterway=none | 44.30687, 0.34398 |
| high | Lock | osm/node/1211868181 | source=osm; status=unverified; waterway=none | 50.29836, 2.83817 |
| high | Lock | osm/node/830505238 | source=osm; status=unverified; waterway=none | 48.77944, 5.15954 |
| high | Lock | osm/node/879024474 | source=osm; status=unverified; waterway=none | 46.31909, -0.77559 |
| high | Lock | osm/node/847820755 | source=osm; status=unverified; waterway=none | 48.72218, 5.25493 |
| high | Lock | osm/node/966156032 | source=osm; status=unverified; waterway=none | 48.81651, 5.00632 |
| high | Lock | osm/node/963255159 | source=osm; status=unverified; waterway=none | 48.59036, 5.45111 |
| high | Lock | osm/node/966145290 | source=osm; status=unverified; waterway=none | 48.80560, 5.07984 |
| high | Lock | osm/node/773911603 | source=osm; status=unverified; waterway=none | 45.68979, 0.15489 |
| high | Lock | osm/node/966029678 | source=osm; status=unverified; waterway=none | 48.60560, 5.40667 |
| high | Lock | osm/node/966034189 | source=osm; status=unverified; waterway=none | 48.61963, 5.40334 |
| high | Lock | osm/node/966117682 | source=osm; status=unverified; waterway=none | 48.70940, 5.28152 |
| high | Lock | osm/node/1904832053 | source=osm; status=unverified; waterway=none | 47.33185, 1.12990 |
| high | Lock | osm/node/976869996 | source=osm; status=unverified; waterway=none | 50.33615, 3.04583 |
| high | Lock | osm/node/249513290 | source=osm; status=unverified; waterway=none | 45.68059, -0.36323 |
| high | Lock | osm/node/847820607 | source=osm; status=unverified; waterway=none | 48.58671, 5.45815 |
| high | Lock | osm/node/847820473 | source=osm; status=unverified; waterway=none | 48.79284, 5.12609 |
| high | Lock | osm/node/1245325998 | source=osm; status=unverified; waterway=none | 50.29842, 2.86873 |
| high | Lock | osm/node/966107712 | source=osm; status=unverified; waterway=none | 48.67438, 5.32422 |
| high | Lock | osm/node/388489379 | source=osm; status=unverified; waterway=none | 47.97681, -3.05425 |
| high | Lock | osm/node/878517179 | source=osm; status=unverified; waterway=none | 48.66193, 5.32737 |
| high | Lock | osm/node/966152694 | source=osm; status=unverified; waterway=none | 48.81744, 5.03021 |
| high | Lock | osm/node/966142928 | source=osm; status=unverified; waterway=none | 48.78747, 5.14030 |
| high | Lock | osm/node/878442617 | source=osm; status=unverified; waterway=none | 48.66804, 5.32429 |
| high | Lock | osm/node/966121629 | source=osm; status=unverified; waterway=none | 48.72361, 5.24535 |
| high | Lock | osm/node/963257195 | source=osm; status=unverified; waterway=none | 48.58630, 5.43496 |
| high | Lock | osm/node/5559616586 | source=osm; status=unverified; waterway=none | 47.97521, -3.04386 |
| high | Lock | osm/node/847820581 | source=osm; status=unverified; waterway=none | 48.80683, 5.04997 |
| high | Lock | osm/node/847820680 | source=osm; status=unverified; waterway=none | 48.74183, 5.20165 |
| high | Lock | osm/node/966027422 | source=osm; status=unverified; waterway=none | 48.59877, 5.41336 |
| high | Lock | osm/node/358477043 | source=osm; status=unverified; waterway=none | 48.44469, -2.03952 |
| high | Lock | osm/node/966109412 | source=osm; status=unverified; waterway=none | 48.68669, 5.31853 |
| high | Lock | osm/node/966102514 | source=osm; status=unverified; waterway=none | 48.65225, 5.33649 |
| high | Lock | osm/node/966123934 | source=osm; status=unverified; waterway=none | 48.73222, 5.21723 |
| high | Lock | osm/node/4713888872 | source=osm; status=unverified; waterway=none | 46.34051, -0.79358 |
| high | Lock | osm/node/829549893 | source=osm; status=unverified; waterway=none | 48.77058, 5.17543 |
| high | Lock | osm/node/2041738904 | source=osm; status=unverified; waterway=none | 44.59975, 2.24222 |
| high | Lock | osm/node/847820708 | source=osm; status=unverified; waterway=none | 48.69485, 5.30935 |
| high | Lock | osm/node/963255678 | source=osm; status=unverified; waterway=none | 48.59106, 5.44174 |
| high | Lock | osm/node/966145694 | source=osm; status=unverified; waterway=none | 48.80366, 5.07054 |
| high | Lock | osm/node/966095372 | source=osm; status=unverified; waterway=none | 48.64005, 5.37734 |
| high | Lock | osm/node/966116774 | source=osm; status=unverified; waterway=none | 48.70585, 5.28743 |
| high | Lock | osm/node/847820690 | source=osm; status=unverified; waterway=none | 48.64427, 5.36385 |
| high | Lock | osm/node/847820740 | source=osm; status=unverified; waterway=none | 48.81595, 5.04255 |
| high | Lock | osm/node/2437558019 | source=osm; status=unverified; waterway=none | 47.84647, -0.19528 |
| high | Lock | osm/node/232134878 | source=osm; status=unverified; waterway=Canal Latéral à la Garonne | 43.97253, 1.22505 |
| high | Lock | osm/node/966154461 | source=osm; status=unverified; waterway=none | 48.81698, 5.01917 |
| high | Lock | osm/node/966028749 | source=osm; status=unverified; waterway=none | 48.59798, 5.40496 |
| high | Lock | osm/node/831127731 | source=osm; status=unverified; waterway=none | 48.76446, 5.17986 |
| high | Lock | osm/node/847820683 | source=osm; status=unverified; waterway=none | 48.80379, 5.10447 |
| high | Lock | osm/node/2060679199 | source=osm; status=unverified; waterway=none | 44.59072, 2.21676 |
| high | Lock | osm/node/966054973 | source=osm; status=unverified; waterway=none | 48.62552, 5.39323 |
| high | Lock | osm/node/963260055 | source=osm; status=unverified; waterway=none | 48.59972, 5.42689 |
| high | Lock | osm/node/1292941411 | source=osm; status=unverified; waterway=none | 50.29851, 2.80248 |
| high | Lock | osm/node/2878374198 | source=osm; status=unverified; waterway=none | 44.28451, 0.32086 |
| high | Lock | osm/node/966128791 | source=osm; status=unverified; waterway=none | 48.75587, 5.18991 |
| high | Lock | osm/node/847820617 | source=osm; status=unverified; waterway=none | 48.72715, 5.23272 |
| high | Lock | osm/node/1292941506 | source=osm; status=unverified; waterway=none | 50.29942, 2.77833 |
| high | Lock | osm/node/847821034 | source=osm; status=unverified; waterway=none | 48.72879, 5.22651 |
| high | Lock | osm/node/963249070 | source=osm; status=unverified; waterway=none | 48.58110, 5.46748 |
| high | Lock | osm/node/966030570 | source=osm; status=unverified; waterway=none | 48.61141, 5.40502 |
| high | Lock | osm/node/966119579 | source=osm; status=unverified; waterway=none | 48.72138, 5.26203 |
| high | Lock | osm/node/1904768367 | source=osm; status=unverified; waterway=none | 47.34524, 1.21269 |
| high | Lock | osm/node/847820885 | source=osm; status=unverified; waterway=none | 48.80660, 5.09364 |
| high | Lock | osm/node/966115427 | source=osm; status=unverified; waterway=none | 48.70301, 5.29556 |
| high | Lock | osm/node/966110147 | source=osm; status=unverified; waterway=none | 48.69059, 5.31520 |
| high | Lock | osm/node/989529386 | source=osm; status=unverified; waterway=none | 50.32507, 2.98946 |
| high | Lock | osm/node/847820940 | source=osm; status=unverified; waterway=none | 48.63983, 5.38688 |
| high | Lock | osm/node/316513795 | source=osm; status=unverified; waterway=none | 50.60750, 4.22464 |
| high | Lock | osm/node/6455143167 | source=osm; status=unverified; waterway=none | 50.51138, 5.58470 |
| high | Lock | osm/node/6455200960 | source=osm; status=unverified; waterway=none | 50.50102, 5.59386 |
| high | Lock | osm/node/4370127447 | source=osm; status=unverified; waterway=none | 50.59915, 5.59337 |
| high | Lock | osm/node/358483054 | source=osm; status=unverified; waterway=Canal d'Ille-et-Rance | 48.38001, -1.87035 |
| high | Lock | osm/way/454945416 | source=osm; status=unverified; waterway=none | 50.79284, 5.69092 |
| high | Lock | osm/node/2747171469 | source=osm; status=unverified; waterway=none | 47.98034, -3.04205 |
| high | Lock | osm/node/1028280187 | source=osm; status=unverified; waterway=none | 47.47717, 3.52483 |
| high | Lock | osm/node/3925296450 | source=osm; status=unverified; waterway=none | 50.99659, -0.50914 |
| high | Lock | osm/node/986566889 | source=osm; status=unverified; waterway=none | 42.57830, -4.31664 |
| high | Lock | osm/node/1380471396 | source=osm; status=unverified; waterway=none | 42.72157, -1.52948 |
| high | Lock | osm/node/1716306287 | source=osm; status=unverified; waterway=none | 43.50473, -1.25128 |
| high | Lock | osm/node/1804855690 | source=osm; status=unverified; waterway=none | 43.29250, -0.87279 |
| high | Lock | osm/node/2286648625 | source=osm; status=unverified; waterway=none | 42.59408, -4.31388 |
| high | Lock | osm/node/2286698583 | source=osm; status=unverified; waterway=none | 41.68399, -4.71903 |
| high | Lock | osm/node/2314753050 | source=osm; status=unverified; waterway=none | 41.74920, -1.12401 |
| high | Lock | osm/node/2317804058 | source=osm; status=unverified; waterway=none | 41.73286, -1.17570 |
| high | Lock | osm/node/2320176883 | source=osm; status=unverified; waterway=none | 42.05521, -1.56360 |
| high | Lock | osm/node/4514226506 | source=osm; status=unverified; waterway=none | 41.90771, -1.36294 |
| high | Lock | osm/node/6049523113 | source=osm; status=unverified; waterway=none | 43.24920, -4.06131 |
| high | Lock | osm/node/6955005804 | source=osm; status=unverified; waterway=none | 43.28959, -4.07489 |
| high | Lock | osm/node/6955005827 | source=osm; status=unverified; waterway=none | 43.29460, -4.07286 |
| high | Lock | osm/node/8357376417 | source=osm; status=unverified; waterway=none | 42.27821, -3.53628 |
| high | Lock | osm/node/9178795141 | source=osm; status=unverified; waterway=none | 42.64636, -3.91352 |
| high | Lock | osm/node/9394524384 | source=osm; status=unverified; waterway=none | 41.65263, -0.85718 |
| high | Lock | osm/node/9907802559 | source=osm; status=unverified; waterway=none | 43.43182, -1.59793 |
| high | Lock | osm/node/9999958954 | source=osm; status=unverified; waterway=none | 42.65593, -3.83627 |
| high | Lock | osm/node/13952306591 | source=osm; status=unverified; waterway=none | 43.19343, -0.60735 |

## Unverified operational status

Locks flagged as operationally unverified, mostly unnamed OSM points without registry match.

Total flagged: **589** · Samples below: **100**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| high | Lock | osm/node/1627585516 | reason=unnamed_osm_without_registry; source=osm | 46.89786, 5.03203 |
| high | Lock | osm/node/679695527 | reason=unnamed_osm_without_registry; source=osm | 45.65646, 9.48694 |
| high | Lock | osm/node/989349086 | reason=unnamed_osm_without_registry; source=osm | 50.33569, 3.02170 |
| high | Lock | osm/node/2051869072 | reason=unnamed_osm_without_registry; source=osm | 50.33485, 3.01441 |
| high | Lock | osm/node/9893375464 | reason=unnamed_osm_without_registry; source=osm | 44.30687, 0.34398 |
| high | Lock | osm/node/1211868181 | reason=unnamed_osm_without_registry; source=osm | 50.29836, 2.83817 |
| high | Lock | osm/node/830505238 | reason=unnamed_osm_without_registry; source=osm | 48.77944, 5.15954 |
| high | Lock | osm/node/879024474 | reason=unnamed_osm_without_registry; source=osm | 46.31909, -0.77559 |
| high | Lock | osm/node/847820755 | reason=unnamed_osm_without_registry; source=osm | 48.72218, 5.25493 |
| high | Lock | osm/node/966156032 | reason=unnamed_osm_without_registry; source=osm | 48.81651, 5.00632 |
| high | Lock | osm/node/963255159 | reason=unnamed_osm_without_registry; source=osm | 48.59036, 5.45111 |
| high | Lock | osm/node/966145290 | reason=unnamed_osm_without_registry; source=osm | 48.80560, 5.07984 |
| high | Lock | osm/node/773911603 | reason=unnamed_osm_without_registry; source=osm | 45.68979, 0.15489 |
| high | Lock | osm/node/966029678 | reason=unnamed_osm_without_registry; source=osm | 48.60560, 5.40667 |
| high | Lock | osm/node/966034189 | reason=unnamed_osm_without_registry; source=osm | 48.61963, 5.40334 |
| high | Lock | osm/node/966117682 | reason=unnamed_osm_without_registry; source=osm | 48.70940, 5.28152 |
| high | Lock | osm/node/1904832053 | reason=unnamed_osm_without_registry; source=osm | 47.33185, 1.12990 |
| high | Lock | osm/node/976869996 | reason=unnamed_osm_without_registry; source=osm | 50.33615, 3.04583 |
| high | Lock | osm/node/249513290 | reason=unnamed_osm_without_registry; source=osm | 45.68059, -0.36323 |
| high | Lock | osm/node/847820607 | reason=unnamed_osm_without_registry; source=osm | 48.58671, 5.45815 |
| high | Lock | osm/node/847820473 | reason=unnamed_osm_without_registry; source=osm | 48.79284, 5.12609 |
| high | Lock | osm/node/1245325998 | reason=unnamed_osm_without_registry; source=osm | 50.29842, 2.86873 |
| high | Lock | osm/node/966107712 | reason=unnamed_osm_without_registry; source=osm | 48.67438, 5.32422 |
| high | Lock | osm/node/388489379 | reason=unnamed_osm_without_registry; source=osm | 47.97681, -3.05425 |
| high | Lock | osm/node/878517179 | reason=unnamed_osm_without_registry; source=osm | 48.66193, 5.32737 |
| high | Lock | osm/node/966152694 | reason=unnamed_osm_without_registry; source=osm | 48.81744, 5.03021 |
| high | Lock | osm/node/966142928 | reason=unnamed_osm_without_registry; source=osm | 48.78747, 5.14030 |
| high | Lock | osm/node/878442617 | reason=unnamed_osm_without_registry; source=osm | 48.66804, 5.32429 |
| high | Lock | osm/node/966121629 | reason=unnamed_osm_without_registry; source=osm | 48.72361, 5.24535 |
| high | Lock | osm/node/963257195 | reason=unnamed_osm_without_registry; source=osm | 48.58630, 5.43496 |
| high | Lock | osm/node/5559616586 | reason=unnamed_osm_without_registry; source=osm | 47.97521, -3.04386 |
| high | Lock | osm/node/847820581 | reason=unnamed_osm_without_registry; source=osm | 48.80683, 5.04997 |
| high | Lock | osm/node/847820680 | reason=unnamed_osm_without_registry; source=osm | 48.74183, 5.20165 |
| high | Lock | osm/node/966027422 | reason=unnamed_osm_without_registry; source=osm | 48.59877, 5.41336 |
| high | Lock | osm/node/358477043 | reason=unnamed_osm_without_registry; source=osm | 48.44469, -2.03952 |
| high | Lock | osm/node/966109412 | reason=unnamed_osm_without_registry; source=osm | 48.68669, 5.31853 |
| high | Lock | osm/node/966102514 | reason=unnamed_osm_without_registry; source=osm | 48.65225, 5.33649 |
| high | Lock | osm/node/966123934 | reason=unnamed_osm_without_registry; source=osm | 48.73222, 5.21723 |
| high | Lock | osm/node/4713888872 | reason=unnamed_osm_without_registry; source=osm | 46.34051, -0.79358 |
| high | Lock | osm/node/829549893 | reason=unnamed_osm_without_registry; source=osm | 48.77058, 5.17543 |
| high | Lock | osm/node/2041738904 | reason=unnamed_osm_without_registry; source=osm | 44.59975, 2.24222 |
| high | Lock | osm/node/847820708 | reason=unnamed_osm_without_registry; source=osm | 48.69485, 5.30935 |
| high | Lock | osm/node/963255678 | reason=unnamed_osm_without_registry; source=osm | 48.59106, 5.44174 |
| high | Lock | osm/node/966145694 | reason=unnamed_osm_without_registry; source=osm | 48.80366, 5.07054 |
| high | Lock | osm/node/966095372 | reason=unnamed_osm_without_registry; source=osm | 48.64005, 5.37734 |
| high | Lock | osm/node/966116774 | reason=unnamed_osm_without_registry; source=osm | 48.70585, 5.28743 |
| high | Lock | osm/node/847820690 | reason=unnamed_osm_without_registry; source=osm | 48.64427, 5.36385 |
| high | Lock | osm/node/847820740 | reason=unnamed_osm_without_registry; source=osm | 48.81595, 5.04255 |
| high | Lock | osm/node/2437558019 | reason=unnamed_osm_without_registry; source=osm | 47.84647, -0.19528 |
| high | Lock | osm/node/232134878 | reason=unnamed_osm_without_registry; source=osm | 43.97253, 1.22505 |
| high | Lock | osm/node/966154461 | reason=unnamed_osm_without_registry; source=osm | 48.81698, 5.01917 |
| high | Lock | osm/node/966028749 | reason=unnamed_osm_without_registry; source=osm | 48.59798, 5.40496 |
| high | Lock | osm/node/831127731 | reason=unnamed_osm_without_registry; source=osm | 48.76446, 5.17986 |
| high | Lock | osm/node/847820683 | reason=unnamed_osm_without_registry; source=osm | 48.80379, 5.10447 |
| high | Lock | osm/node/2060679199 | reason=unnamed_osm_without_registry; source=osm | 44.59072, 2.21676 |
| high | Lock | osm/node/966054973 | reason=unnamed_osm_without_registry; source=osm | 48.62552, 5.39323 |
| high | Lock | osm/node/963260055 | reason=unnamed_osm_without_registry; source=osm | 48.59972, 5.42689 |
| high | Lock | osm/node/1292941411 | reason=unnamed_osm_without_registry; source=osm | 50.29851, 2.80248 |
| high | Lock | osm/node/2878374198 | reason=unnamed_osm_without_registry; source=osm | 44.28451, 0.32086 |
| high | Lock | osm/node/966128791 | reason=unnamed_osm_without_registry; source=osm | 48.75587, 5.18991 |
| high | Lock | osm/node/847820617 | reason=unnamed_osm_without_registry; source=osm | 48.72715, 5.23272 |
| high | Lock | osm/node/1292941506 | reason=unnamed_osm_without_registry; source=osm | 50.29942, 2.77833 |
| high | Lock | osm/node/847821034 | reason=unnamed_osm_without_registry; source=osm | 48.72879, 5.22651 |
| high | Lock | osm/node/963249070 | reason=unnamed_osm_without_registry; source=osm | 48.58110, 5.46748 |
| high | Lock | osm/node/966030570 | reason=unnamed_osm_without_registry; source=osm | 48.61141, 5.40502 |
| high | Lock | osm/node/966119579 | reason=unnamed_osm_without_registry; source=osm | 48.72138, 5.26203 |
| high | Lock | osm/node/1904768367 | reason=unnamed_osm_without_registry; source=osm | 47.34524, 1.21269 |
| high | Lock | osm/node/847820885 | reason=unnamed_osm_without_registry; source=osm | 48.80660, 5.09364 |
| high | Lock | osm/node/966115427 | reason=unnamed_osm_without_registry; source=osm | 48.70301, 5.29556 |
| high | Lock | osm/node/966110147 | reason=unnamed_osm_without_registry; source=osm | 48.69059, 5.31520 |
| high | Lock | osm/node/989529386 | reason=unnamed_osm_without_registry; source=osm | 50.32507, 2.98946 |
| high | Lock | osm/node/847820940 | reason=unnamed_osm_without_registry; source=osm | 48.63983, 5.38688 |
| high | Lock | osm/node/316513795 | reason=unnamed_osm_without_registry; source=osm | 50.60750, 4.22464 |
| high | Lock | osm/node/6455143167 | reason=unnamed_osm_without_registry; source=osm | 50.51138, 5.58470 |
| high | Lock | osm/node/6455200960 | reason=unnamed_osm_without_registry; source=osm | 50.50102, 5.59386 |
| high | Lock | osm/node/4370127447 | reason=unnamed_osm_without_registry; source=osm | 50.59915, 5.59337 |
| high | Lock | osm/node/358483054 | reason=unnamed_osm_without_registry; source=osm | 48.38001, -1.87035 |
| high | Lock | osm/way/454945416 | reason=unnamed_osm_without_registry; source=osm | 50.79284, 5.69092 |
| high | Lock | osm/node/2747171469 | reason=unnamed_osm_without_registry; source=osm | 47.98034, -3.04205 |
| high | Lock | osm/node/1028280187 | reason=unnamed_osm_without_registry; source=osm | 47.47717, 3.52483 |
| high | Lock | osm/node/3925296450 | reason=unnamed_osm_without_registry; source=osm | 50.99659, -0.50914 |
| high | Lock | osm/node/986566889 | reason=unnamed_osm_without_registry; source=osm | 42.57830, -4.31664 |
| high | Lock | osm/node/1380471396 | reason=unnamed_osm_without_registry; source=osm | 42.72157, -1.52948 |
| high | Lock | osm/node/1716306287 | reason=unnamed_osm_without_registry; source=osm | 43.50473, -1.25128 |
| high | Lock | osm/node/1804855690 | reason=unnamed_osm_without_registry; source=osm | 43.29250, -0.87279 |
| high | Lock | osm/node/2286648625 | reason=unnamed_osm_without_registry; source=osm | 42.59408, -4.31388 |
| high | Lock | osm/node/2286698583 | reason=unnamed_osm_without_registry; source=osm | 41.68399, -4.71903 |
| high | Lock | osm/node/2314753050 | reason=unnamed_osm_without_registry; source=osm | 41.74920, -1.12401 |
| high | Lock | osm/node/2317804058 | reason=unnamed_osm_without_registry; source=osm | 41.73286, -1.17570 |
| high | Lock | osm/node/2320176883 | reason=unnamed_osm_without_registry; source=osm | 42.05521, -1.56360 |
| high | Lock | osm/node/4514226506 | reason=unnamed_osm_without_registry; source=osm | 41.90771, -1.36294 |
| high | Lock | osm/node/6049523113 | reason=unnamed_osm_without_registry; source=osm | 43.24920, -4.06131 |
| high | Lock | osm/node/6955005804 | reason=unnamed_osm_without_registry; source=osm | 43.28959, -4.07489 |
| high | Lock | osm/node/6955005827 | reason=unnamed_osm_without_registry; source=osm | 43.29460, -4.07286 |
| high | Lock | osm/node/8357376417 | reason=unnamed_osm_without_registry; source=osm | 42.27821, -3.53628 |
| high | Lock | osm/node/9178795141 | reason=unnamed_osm_without_registry; source=osm | 42.64636, -3.91352 |
| high | Lock | osm/node/9394524384 | reason=unnamed_osm_without_registry; source=osm | 41.65263, -0.85718 |
| high | Lock | osm/node/9907802559 | reason=unnamed_osm_without_registry; source=osm | 43.43182, -1.59793 |
| high | Lock | osm/node/9999958954 | reason=unnamed_osm_without_registry; source=osm | 42.65593, -3.83627 |
| high | Lock | osm/node/13952306591 | reason=unnamed_osm_without_registry; source=osm | 43.19343, -0.60735 |

## Inferred contact data

Locks whose phone/VHF was inherited from canal-level defaults rather than direct registry match.

Total flagged: **319** · Samples below: **100**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| medium | Ancienne Écluse de Pont-Tugny | osm/way/217314950 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.75862, 3.16621 |
| medium | Écluse 'Hauteville | osm/node/964044345 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.87677, 3.52924 |
| medium | Écluse 13 de Sillery | osm/node/368982651 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.20134, 4.13629 |
| medium | écluse 14 de l’Espérance | osm/node/988770491 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.18956, 4.15853 |
| medium | écluse 15 de Beaumont | osm/node/990228606 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.17549, 4.18985 |
| medium | écluse 16 de Wez | osm/node/990228084 | contacts inherited from canal defaults; source=osm,canal_inferred | 49.16790, 4.20101 |
| medium | Écluse 3 Landrecies | osm/node/460025167 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 50.12658, 3.68770 |
| medium | Écluse d'Acy-Romance | osm/node/1001183231 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.50486, 4.33459 |
| medium | Écluse d'Allaines | osm/node/1749571473 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.96763, 2.94901 |
| medium | Écluse d'Asfeld | osm/node/1001215666 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.48185, 4.12451 |
| medium | Écluse d'Attigny | osm/node/1001135957 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.47589, 4.58919 |
| medium | Écluse d'Autigny-le-Grand | osm/node/969779317 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.46919, 5.13787 |
| medium | Écluse d'Einville-aux-Jard | osm/node/260286945 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.65327, 6.47241 |
| medium | Écluse d'Erstein | osm/node/884197907 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.41693, 7.69579 |
| medium | Écluse d'Eschau | osm/node/954767300 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.48197, 7.72103 |
| medium | Écluse d'Escommes | osm/node/987455959 | contacts inherited from canal defaults; source=osm,canal_inferred | 47.23049, 4.59052 |
| medium | Écluse d'Étrepy | osm/way/83048727 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.76826, 4.80364 |
| medium | Écluse d'Étreux (#1069421669) | osm/node/1069421669 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.99470, 3.66167 |
| medium | Écluse d'Étreux (#1069437335) | osm/node/1069437335 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.98826, 3.64703 |
| medium | Écluse d'Étreux (#964043351) | osm/node/964043351 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.98969, 3.65048 |
| medium | Écluse d'Étreux (#964043502) | osm/node/964043502 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.99636, 3.66532 |
| medium | Écluse d'Étreux (#964043855) | osm/node/964043855 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.99844, 3.68360 |
| medium | Écluse d'Étreux (#964044038) | osm/node/964044038 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.99588, 3.67435 |
| medium | Écluse d'Eurville | osm/node/968931004 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.59136, 5.04078 |
| medium | Écluse d'Hallignicourt | osm/node/961466734 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.64536, 4.87347 |
| medium | Écluse d'Hamegicourt | osm/node/964044086 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.75054, 3.37589 |
| medium | Écluse d'Hannapes (#1069514966) | osm/node/1069514966 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.96053, 3.61711 |
| medium | Écluse d'Hannapes (#964044007) | osm/node/964044007 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.97094, 3.62739 |
| medium | Écluse d'Hénaménil | osm/node/3087208858 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.67814, 6.57290 |
| medium | Écluse d'Heuilley-Cotton (1) | osm/way/246186686 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.76886, 5.35958 |
| medium | Écluse d'Heuilley-Cotton (2) | osm/way/82588229 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.76674, 5.35527 |
| medium | Écluse d'Heuilley-Cotton (3) | osm/way/82588223 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.76463, 5.35081 |
| medium | Écluse d'Heuilley-Cotton (4) | osm/way/82542041 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.76164, 5.34799 |
| medium | Écluse d'Heuilley-Cotton (5) | osm/way/82541998 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.75812, 5.34632 |
| medium | Écluse d'Heuilley-Cotton (6) | osm/way/82541924 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.75557, 5.34295 |
| medium | Écluse d'Hoericourt | osm/node/968842696 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.64089, 4.90437 |
| medium | Écluse d'Honnecourt | osm/node/1073954741 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 50.04027, 3.19973 |
| medium | Écluse d'Illkirch-Graffenstaden (#648978739) | osm/node/648978739 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.54570, 7.73191 |
| medium | Écluse d'Illkirch-Graffenstaden (#652809052) | osm/node/652809052 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.51038, 7.72736 |
| medium | Écluse d'Obenheim | osm/node/954791949 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.36576, 7.67605 |
| medium | Écluse d'Omissy | osm/node/1073861791 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.88053, 3.31654 |
| medium | Écluse d'Origny-Sainte-Benoite | osm/node/964044141 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.84373, 3.48235 |
| medium | Écluse d'Ors | osm/node/760680868 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 50.09932, 3.63536 |
| medium | Écluse de Adecourt | osm/node/966192447 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.73906, 4.66230 |
| medium | Écluse de Banteux | osm/node/1073955440 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 50.06026, 3.20155 |
| medium | Écluse de Bantouzelle | osm/node/1073954792 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 50.06429, 3.20209 |
| medium | Écluse de Bauzemont | osm/node/156938780 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.67112, 6.52573 |
| medium | Écluse de Bayard | osm/node/847700387 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.55407, 5.07236 |
| medium | Écluse de Beaumont (35) | osm/way/82458115 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.46168, 5.37210 |
| medium | Écluse de Bernot | osm/node/964044605 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.86388, 3.50321 |
| medium | Écluse de Berthenicourt | osm/node/964045403 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.76965, 3.39005 |
| medium | Écluse de Bienville | osm/node/847700370 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.57134, 5.04333 |
| medium | Écluse de Biermes | osm/node/1001173375 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.49091, 4.39508 |
| medium | Écluse de Bignicourt-sur-Saulx | osm/way/83049234 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.76750, 4.77751 |
| medium | Écluse de Bise-l'Asaut | osm/way/82536050 | contacts inherited from canal defaults; source=osm,canal_inferred | 47.69836, 5.32892 |
| medium | Écluse de Blagny | osm/way/82524891 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.43911, 5.37454 |
| medium | Écluse de Boeval | osm/node/963260064 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.59058, 5.43026 |
| medium | Écluse de Bois L'abbaye | osm/node/760710594 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 50.04710, 3.64322 |
| medium | Écluse de Bologne | osm/node/970716069 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.20382, 5.14890 |
| medium | Écluse de Bonneval | osm/node/451717515 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.41517, 5.16206 |
| medium | Ecluse de Boofzheim | osm/node/287867135 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.33689, 7.66356 |
| medium | Écluse de Bosquet | osm/node/1073954883 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 50.02803, 3.19753 |
| medium | Écluse de Bracheux | osm/node/1075062855 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 50.11719, 3.19267 |
| medium | Écluse de Bréthenay | osm/node/451721424 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.15359, 5.13656 |
| medium | Écluse de Breuil | osm/node/969770223 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.50637, 5.12419 |
| medium | Écluse de Brissy | osm/node/1910001550 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.73682, 3.36934 |
| medium | Écluse de Brusson | osm/way/83050419 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.74702, 4.69773 |
| medium | Écluse de Bussy | osm/node/633741072 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.46374, 5.16165 |
| medium | Écluse de Buxières | osm/node/970473199 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.28292, 5.14516 |
| medium | Écluse de Campagne | osm/node/2734441552 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.65211, 2.96413 |
| medium | Écluse de Cantigneul | osm/node/960163867 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 50.15402, 3.18474 |
| medium | Écluse de Chamarandes | osm/node/961635061 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.08973, 5.15833 |
| medium | Écluse de Chamouilley | osm/node/968925983 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.60168, 5.04013 |
| medium | Écluse de Chanoy | osm/way/82591799 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.92343, 5.29845 |
| medium | Écluse de Chatillon-sur-Oise | osm/node/964044464 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.78673, 3.42061 |
| medium | Écluse de Cheuge | osm/way/82456775 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.37792, 5.39779 |
| medium | Écluse de Chevillon | osm/node/969767538 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.52343, 5.11068 |
| medium | Écluse de Chevol | osm/way/83047651 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.80008, 4.93888 |
| medium | Écluse de Choignes | osm/node/961645122 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.10807, 5.17260 |
| medium | Écluse de Choilley | osm/way/82535315 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.66560, 5.35129 |
| medium | Écluse de Cléry-sur-Somme | osm/node/1410531801 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.94419, 2.90445 |
| medium | Écluse de Condes | osm/node/963008584 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.14687, 5.13963 |
| medium | Écluse de Contrisson | osm/node/966172937 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.80515, 4.95012 |
| medium | Écluse de Courchamp | osm/way/82533410 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.60339, 5.37461 |
| medium | Écluse de Creux Suzon | osm/node/507246547 | contacts inherited from canal defaults; source=osm,canal_inferred | 47.31259, 4.88522 |
| medium | Écluse de Crévic | osm/node/156938444 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.64101, 6.39470 |
| medium | Écluse de Curel | osm/node/969772435 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.49009, 5.13015 |
| medium | Écluse de Cusey | osm/way/82533812 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.63179, 5.33479 |
| medium | Écluse de Damzelle | osm/node/847820612 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.81370, 4.97693 |
| medium | Écluse de Dardenay | osm/way/82534442 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.64992, 5.34472 |
| medium | Écluse de Dombasle-sur-Meurthe | osm/node/864691530 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.63027, 6.35448 |
| medium | Écluse de Dommarien | osm/way/82535665 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.68589, 5.34353 |
| medium | Écluse de Fargniers I | osm/node/501558175 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.66129, 3.30130 |
| medium | Écluse de Fargniers II | osm/node/501558144 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.65722, 3.30227 |
| medium | Écluse de Fargniers III | osm/node/499952888 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.65172, 3.30368 |
| medium | Écluse de Feuillaucourt | osm/node/160637910 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.95634, 2.92154 |
| medium | Écluse de Fontaine-Française | osm/way/82526392 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.51773, 5.40066 |
| medium | Écluse de Fontaine-lès-Clercs | osm/node/1075264562 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 49.80730, 3.22851 |
| medium | Écluse de Fontaines (#847700491) | osm/node/847700491 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 48.54330, 5.09802 |
| medium | Écluse de Fontenelle | osm/way/82459622 | contacts inherited from canal defaults; source=osm,euris,canal_inferred | 47.50736, 5.39372 |

## Nearby duplicate locks

Different lock records within 120 m sharing the same normalized name.

Total flagged: **0** · Samples below: **0**

_No sample selected._

## Nearby cross-source lock pairs

Different records within 120 m coming from different source sets (possible merge miss).

Total flagged: **0** · Samples below: **0**

_No sample selected._

## Same lock name far apart

Identical normalized names reused for features more than 5 km apart.

Total flagged: **45** · Samples below: **45**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| medium | Ancienne écluse de Méricourt | osm/way/910022003 / osm/node/1901342154 | 2 features share the same normalized name up to 125 km apart | 49.02945, 1.61760 |
| medium | Écluse Bayard | osm/way/93615246 / osm/node/847700387 | 2 features share the same normalized name up to 616 km apart | 43.61077, 1.45301 |
| medium | Écluse d'Eguilly | osm/node/259191948 / osm/node/1002958352 | 2 features share the same normalized name up to 72 km apart | 47.30004, 4.50802 |
| medium | Écluse de Barel (#2601159911) | osm/node/2601159911 / osm/node/580922866 | 2 features share the same normalized name up to 66 km apart | 47.90435, -2.47107 |
| medium | Écluse de Beaumont | osm/node/361501336 / osm/way/82458115 | 2 features share the same normalized name up to 577 km apart | 47.78591, -2.31832 |
| medium | Écluse de Bon Repos (#1978717350) | osm/node/1978717350 / osm/node/434001607 | 2 features share the same normalized name up to 655 km apart | 48.21235, -3.13019 |
| medium | Écluse de Braux (#508588222) | osm/node/508588222 / osm/node/966170257 | 2 features share the same normalized name up to 161 km apart | 47.40346, 4.43050 |
| medium | Écluse de Chailly (#1638846085) | osm/node/1638846085 / osm/node/508499273 | 2 features share the same normalized name up to 166 km apart | 47.94799, 2.54176 |
| medium | Écluse de Châtillon (#546396764) | osm/node/546396764 / osm/node/571499071 | 2 features share the same normalized name up to 80 km apart | 47.81549, 2.84399 |
| medium | Écluse de Dampierre (#491494127) | osm/node/491494127 / osm/node/728307637 / osm/way/82458567 | 3 features share the same normalized name up to 102 km apart | 47.47571, 6.73551 |
| medium | Écluse de Dennevy (#508040489) | osm/node/508040489 / osm/node/991607953 / osm/node/991839374 | 3 features share the same normalized name up to 43 km apart | 47.24317, 4.75649 |
| medium | Écluse de Fontaines (#324301775) | osm/node/324301775 / osm/node/324301828 / osm/node/847700491 | 3 features share the same normalized name up to 190 km apart | 46.84760, 4.80791 |
| medium | Écluse de Fontenoy (#2337458844) | osm/node/2337458844 / osm/node/509210886 | 2 features share the same normalized name up to 213 km apart | 49.39897, 3.20123 |
| medium | Écluse de Fourneau (#1863990211) | osm/node/1863990211 / osm/node/502925326 | 2 features share the same normalized name up to 52 km apart | 46.75768, 4.51158 |
| medium | Écluse de Fresnes | osm/node/430289287 / osm/way/258539630 | 2 features share the same normalized name up to 177 km apart | 48.93913, 2.75603 |
| medium | Écluse de Garde (#364694327) | osm/node/364694327 / osm/node/954823929 | 2 features share the same normalized name up to 145 km apart | 47.34198, 6.36050 |
| medium | Écluse de Givry (#1001152163) | osm/node/1001152163 / osm/node/347770615 | 2 features share the same normalized name up to 311 km apart | 49.48765, 4.55255 |
| medium | Écluse de l'Ermite | osm/node/948389060 / osm/node/980208360 | 2 features share the same normalized name up to 208 km apart | 47.36344, 6.45194 |
| medium | Écluse de l'Île (#1128149421) | osm/node/1128149421 / osm/node/442588620 | 2 features share the same normalized name up to 68 km apart | 48.24855, -3.57449 |
| medium | Écluse de l'Océan | osm/node/263513690 / osm/way/93749070 | 2 features share the same normalized name up to 430 km apart | 46.73170, 4.47552 |
| medium | Écluse de la Chaume (#502925316) | osm/node/502925316 / osm/node/508040589 | 2 features share the same normalized name up to 9 km apart | 47.22209, 4.60840 |
| medium | Écluse de la Folie (#293090699) | osm/node/293090699 / osm/node/914789725 | 2 features share the same normalized name up to 50 km apart | 48.02037, 2.70829 |
| medium | Écluse de La Motte | osm/node/339580744 / osm/node/833706959 | 2 features share the same normalized name up to 76 km apart | 46.76738, 4.52872 |
| medium | Écluse de la Noue | osm/node/870126572 / osm/node/1032084429 | 2 features share the same normalized name up to 142 km apart | 48.63906, 4.92694 |
| medium | Écluse de La Tuilerie | osm/node/950690786 / osm/node/343458927 | 2 features share the same normalized name up to 214 km apart | 47.09986, 5.31903 |
| medium | Écluse de Marigny (#353836198) | osm/node/353836198 / osm/node/353836199 / osm/node/508826707 | 13 features share the same normalized name up to 64 km apart | 47.44665, 4.42220 |
| medium | Écluse de Moulin Brulé | osm/node/571497522 / osm/node/545939938 | 2 features share the same normalized name up to 76 km apart | 47.34283, 3.62721 |
| medium | Écluse de Notre-Dame | osm/node/480132379 / osm/way/97987935 | 2 features share the same normalized name up to 485 km apart | 47.68875, 2.83983 |
| medium | Écluse de Noyers-sur-Cher (#176553146) | osm/way/176553146 / osm/way/891289905 | 2 features share the same normalized name up to 49 km apart | 47.27507, 1.39340 |
| medium | Écluse de Pouilly | osm/node/259191887 / osm/way/82461215 | 2 features share the same normalized name up to 74 km apart | 47.26771, 4.53671 |
| medium | Écluse de Rougemont (#295717049) | osm/node/295717049 / osm/node/509256430 | 2 features share the same normalized name up to 133 km apart | 47.93105, 2.52129 |
| medium | Écluse de Saint-Aignan (#507110029) | osm/node/507110029 / osm/node/870992942 / osm/node/999710779 | 3 features share the same normalized name up to 236 km apart | 47.66542, 3.67541 |
| medium | Écluse de Saint-Gilles (#92499294) | osm/way/92499294 / osm/node/991614218 | 2 features share the same normalized name up to 360 km apart | 43.64426, 4.43257 |
| medium | Écluse de Saint-Martin | osm/node/847372755 / osm/node/260916884 / osm/node/60697992 | 4 features share the same normalized name up to 447 km apart | 47.85906, 4.05390 |
| medium | Écluse de Saint-Maurice | osm/node/945282972 / osm/way/82462544 / osm/node/2446789465 | 3 features share the same normalized name up to 348 km apart | 47.44802, 6.65025 |
| medium | Écluse de Saint-Michel | osm/node/247322426 / osm/node/1100350841 | 2 features share the same normalized name up to 743 km apart | 49.02069, 7.08123 |
| medium | Écluse de Sainte-Barbe (#539718429) | osm/way/539718429 / osm/node/545822680 | 2 features share the same normalized name up to 447 km apart | 47.88552, -3.10543 |
| medium | Écluse de Saverne (#30923680) | osm/node/30923680 / osm/node/30923685 / osm/node/700229520 | 7 features share the same normalized name up to 6 km apart | 48.72418, 7.32295 |
| medium | Écluse de Sermaize (#746178596) | osm/node/746178596 / osm/node/987454269 | 2 features share the same normalized name up to 291 km apart | 49.61870, 2.96990 |
| medium | Ecluse de Stang ar Dour | osm/node/442497489 / osm/node/2000685464 | 2 features share the same normalized name up to 16 km apart | 48.20403, -3.27929 |
| medium | Écluse de Villeneuve | osm/node/991565254 / osm/way/97987933 | 2 features share the same normalized name up to 398 km apart | 46.78470, 4.55579 |
| medium | Écluse de Villiers (#571195475) | osm/node/571195475 / osm/node/847700417 | 2 features share the same normalized name up to 155 km apart | 47.41109, 3.57972 |
| medium | Écluse du Moulin Rouge | osm/node/2098719477 / osm/way/82590163 | 2 features share the same normalized name up to 228 km apart | 47.94443, 2.28321 |
| medium | Écluse du Moulin-Neuf (#545710407) | osm/node/545710407 / osm/node/988685086 | 2 features share the same normalized name up to 67 km apart | 47.68283, 2.82705 |
| medium | Écluse du Moustoir (#2604505518) | osm/node/2604505518 / osm/node/2604522221 | 2 features share the same normalized name up to 22 km apart | 48.18229, -3.78606 |

## Auto-disambiguated lock names

Names generated as "Lock N — …" because several nearby features shared the same label.

Total flagged: **80** · Samples below: **80**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| medium | Lock 1 — Anseremme | osm/node/1038036539 | auto-disambiguated duplicate lock name | 50.36009, 4.87257 |
| medium | Lock 1 — Ath-Blaton | osm/node/4428934819 | auto-disambiguated duplicate lock name | 50.50136, 3.67435 |
| medium | Lock 1 — Bootsschleuse Klingenberg | osm/way/93626210 | auto-disambiguated duplicate lock name | 49.77931, 9.17969 |
| medium | Lock 1 — Centrale-écluse de Châteauneuf-du-Rhône | osm/node/2393879135 | auto-disambiguated duplicate lock name | 44.49958, 4.70725 |
| medium | Lock 1 — Custines | osm/node/1474374596 | auto-disambiguated duplicate lock name | 48.78847, 6.12374 |
| medium | Lock 1 — derelict_canal | osm/node/2281182248 | auto-disambiguated duplicate lock name | 46.56977, 2.60173 |
| medium | Lock 1 — Écluse d'Aingeray | osm/node/978338544 | auto-disambiguated duplicate lock name | 48.75613, 6.03322 |
| medium | Lock 1 — Écluse de Beauchastel | osm/node/2398826445 | auto-disambiguated duplicate lock name | 44.82430, 4.80996 |
| medium | Lock 1 — Écluse de Beauregard | osm/node/805877390 | auto-disambiguated duplicate lock name | 43.99027, 0.36708 |
| medium | Lock 1 — Ecluse de Bourg-les-Valence | osm/node/1007006544 | auto-disambiguated duplicate lock name | 44.96347, 4.87105 |
| medium | Lock 1 — Écluse de Chatou | osm/node/1739630846 | auto-disambiguated duplicate lock name | 48.89351, 2.16436 |
| medium | Lock 1 — Écluse de Courchelettes | osm/node/975496388 | auto-disambiguated duplicate lock name | 50.34323, 3.05276 |
| medium | Lock 1 — Écluse de Douai | osm/node/983028967 | auto-disambiguated duplicate lock name | 50.37642, 3.07290 |
| medium | Lock 1 — Écluse de Fessenheim | osm/node/30968526 | auto-disambiguated duplicate lock name | 47.90960, 7.57146 |
| medium | Lock 1 — Écluse de Gâteau | osm/way/219037923 | auto-disambiguated duplicate lock name | 46.72166, 2.55680 |
| medium | Lock 1 — Écluse de Gervans | osm/node/2400593998 | auto-disambiguated duplicate lock name | 45.10921, 4.82115 |
| medium | Lock 1 — Écluse de Gœulzin | osm/node/967436389 | auto-disambiguated duplicate lock name | 50.31588, 3.07951 |
| medium | Lock 1 — Écluse de Kembs-Niffer - Ottmarsheim | osm/node/276103177 | auto-disambiguated duplicate lock name | 47.71158, 7.50196 |
| medium | Lock 1 — Écluse de Königsmacker | osm/node/617277225 | auto-disambiguated duplicate lock name | 49.39930, 6.26687 |
| medium | Lock 1 — Écluse de la Croix Blanche | osm/way/219037925 | auto-disambiguated duplicate lock name | 46.73256, 2.63570 |
| medium | Lock 1 — Écluse de La Place | osm/node/286954256 | auto-disambiguated duplicate lock name | 47.64044, 2.74895 |
| medium | Lock 1 — Écluse de la Roche | osm/node/6307955696 | auto-disambiguated duplicate lock name | 48.24080, -0.66693 |
| medium | Lock 1 — Écluse de Mardyck | osm/node/160626065 | auto-disambiguated duplicate lock name | 51.02459, 2.26735 |
| medium | Lock 1 — Écluse de Marolles | osm/node/123786830 | auto-disambiguated duplicate lock name | 48.38829, 3.03105 |
| medium | Lock 1 — Écluse de Montceau | osm/node/8276560664 | auto-disambiguated duplicate lock name | 46.83085, 2.60302 |
| medium | Lock 1 — Écluse de Montgon | osm/node/999853356 | auto-disambiguated duplicate lock name | 49.50060, 4.70545 |
| medium | Lock 1 — Écluse de Neuves-Maisons | osm/node/734885777 | auto-disambiguated duplicate lock name | 48.60741, 6.10396 |
| medium | Lock 1 — Écluse de Pont-Malin | osm/node/966040227 | auto-disambiguated duplicate lock name | 50.26794, 3.30197 |
| medium | Lock 1 — Écluse de Remilly-Aillicourt | osm/node/741612968 | auto-disambiguated duplicate lock name | 49.66527, 4.97469 |
| medium | Lock 1 — Écluse de Rhinau | osm/node/276169802 | auto-disambiguated duplicate lock name | 48.29706, 7.67843 |
| medium | Lock 1 — Écluse de Sablons | osm/node/1868589835 | auto-disambiguated duplicate lock name | 45.30700, 4.79783 |
| medium | Lock 1 — Écluse de Saint-Maurice | osm/node/833706944 | auto-disambiguated duplicate lock name | 46.81926, 3.45546 |
| medium | Lock 1 — Écluse de Seurre | osm/node/1627294186 | auto-disambiguated duplicate lock name | 47.00467, 5.14049 |
| medium | Lock 1 — Écluse de Trith | osm/node/750502388 | auto-disambiguated duplicate lock name | 50.31582, 3.47608 |
| medium | Lock 1 — Écluse de Valenciennes dite de Folien | osm/node/569217065 | auto-disambiguated duplicate lock name | 50.36705, 3.51816 |
| medium | Lock 1 — Écluse de Vallabrègues | osm/node/1521595308 | auto-disambiguated duplicate lock name | 43.82394, 4.64214 |
| medium | Lock 1 — Écluse de Vaugris | osm/node/1871092751 | auto-disambiguated duplicate lock name | 45.49360, 4.82804 |
| medium | Lock 1 — Écluse de Warinvaux | osm/node/261059858 | auto-disambiguated duplicate lock name | 49.38470, 5.18053 |
| medium | Lock 1 — Écluse des Fontinettes | osm/node/160626137 | auto-disambiguated duplicate lock name | 50.72906, 2.30654 |
| medium | Lock 1 — Écluse du Chesne | osm/node/999806911 | auto-disambiguated duplicate lock name | 49.51700, 4.73485 |
| medium | Lock 1 — Écluse du Grand Carré | osm/node/32258690 | auto-disambiguated duplicate lock name | 50.64836, 3.04636 |
| medium | Lock 1 — Écluse du Pont | osm/node/2601357128 | auto-disambiguated duplicate lock name | 48.11170, -2.82370 |
| medium | Lock 1 — Écluse du Vesoult | osm/node/2480488891 | auto-disambiguated duplicate lock name | 48.44867, 3.32243 |
| medium | Lock 1 — Ecluse n°1 d'Epineau-les-Voves | osm/node/564861077 | auto-disambiguated duplicate lock name | 47.96161, 3.47202 |
| medium | Lock 1 — Écluse n°1 de Varennes-sur-Seine | osm/node/195426191 | auto-disambiguated duplicate lock name | 48.37674, 2.91643 |
| medium | Lock 1 — Écluse n°10 d'Ars-sur-Moselle | osm/node/2333891277 | auto-disambiguated duplicate lock name | 49.07303, 6.08201 |
| medium | Lock 1 — Écluse n°13 d'Orne Richemont | osm/node/2336912933 | auto-disambiguated duplicate lock name | 49.22669, 6.18301 |
| medium | Lock 1 — Écluse n°17 de Saint-Maur | osm/node/674077870 | auto-disambiguated duplicate lock name | 48.81291, 2.45624 |
| medium | Lock 1 — Écluse n°2 de Champagne-sur-Seine | osm/node/573493412 | auto-disambiguated duplicate lock name | 48.40113, 2.79370 |
| medium | Lock 1 — Écluse N°3 de Dracé | osm/node/2521505378 | auto-disambiguated duplicate lock name | 46.15555, 4.79972 |
| medium | Lock 1 — Écluse n°3 de la Cave | osm/node/833615625 | auto-disambiguated duplicate lock name | 48.48247, 2.70813 |
| medium | Lock 1 — Écluse N°4 d'Ormes | osm/node/1844554670 | auto-disambiguated duplicate lock name | 46.61845, 4.94735 |
| medium | Lock 1 — Écluse n°4 de Vives-Eaux | osm/node/388382788 | auto-disambiguated duplicate lock name | 48.52170, 2.58632 |
| medium | Lock 1 — Ecluse n°5 de Boran | osm/node/260714004 | auto-disambiguated duplicate lock name | 49.14816, 2.35810 |
| medium | Lock 1 — Écluse n°6 de Pompey-Frouard | osm/node/978360164 | auto-disambiguated duplicate lock name | 48.76213, 6.11520 |
| medium | Lock 1 — Écluse n°7 du Coudray | osm/node/1144088035 | auto-disambiguated duplicate lock name | 48.57247, 2.48336 |
| medium | Lock 1 — Écluse n°9 d'Ablon | osm/node/2480488981 | auto-disambiguated duplicate lock name | 48.71902, 2.41485 |
| medium | Lock 1 — Écluse n°9 de Vigneux | osm/node/1147933732 | auto-disambiguated duplicate lock name | 48.71797, 2.41670 |
| medium | Lock 1 — Écluse No 1 | osm/node/1065448964 | auto-disambiguated duplicate lock name | 49.46897, 3.55167 |
| medium | Lock 1 — Écluse No 2 | osm/node/1066071303 | auto-disambiguated duplicate lock name | 49.47990, 3.54402 |
| medium | Lock 1 — Écluse No 3 | osm/node/1066071128 | auto-disambiguated duplicate lock name | 49.49814, 3.52520 |
| medium | Lock 1 — Écluse no 3 de Lanaye | osm/way/454945417 | auto-disambiguated duplicate lock name | 50.79504, 5.69106 |
| medium | Lock 1 — Écluse No 6 | osm/node/1066463305 | auto-disambiguated duplicate lock name | 49.51369, 3.28006 |
| medium | Lock 1 — Écluse No 7 | osm/node/1066500328 | auto-disambiguated duplicate lock name | 49.59116, 3.19138 |
| medium | Lock 1 — Écluse numéro 4 Fontenoy | osm/node/978308289 | auto-disambiguated duplicate lock name | 48.70761, 5.96359 |
| medium | Lock 1 — Écluse numéro 8 Blénod-lès-Pont-à-Mousson | osm/node/82471931 | auto-disambiguated duplicate lock name | 48.87105, 6.07140 |
| medium | Lock 1 — Écluse rive droite n°10 bis de Port-a-l'Anglais | osm/node/1147963902 | auto-disambiguated duplicate lock name | 48.79828, 2.41915 |
| medium | Lock 1 — Écluse rive gauche n°10 bis de port-à-l'Anglais | osm/node/1147963928 | auto-disambiguated duplicate lock name | 48.79696, 2.41779 |
| medium | Lock 1 — Écluse Watier | osm/node/2381053211 | auto-disambiguated duplicate lock name | 51.04962, 2.35464 |
| medium | Lock 1 — Genk middensas | osm/node/1391485545 | auto-disambiguated duplicate lock name | 50.93589, 5.49301 |
| medium | Lock 1 — La Somme Canalisée | osm/node/1901187373 | auto-disambiguated duplicate lock name | 50.17593, 1.65092 |
| medium | Lock 1 — Macaire | osm/way/34648781 | auto-disambiguated duplicate lock name | 47.85553, -1.77896 |
| medium | Lock 1 — Pagny sur Moselle | osm/node/2337584314 | auto-disambiguated duplicate lock name | 48.98250, 6.03099 |
| medium | Lock 1 — Pierre-Bénite | osm/node/1128290663 | auto-disambiguated duplicate lock name | 45.70423, 4.84212 |
| medium | Lock 1 — Schleuse Detzem | osm/way/164941668 | auto-disambiguated duplicate lock name | 49.81767, 6.84548 |
| medium | Lock 1 — Schleuse Mettlach | osm/way/165617948 | auto-disambiguated duplicate lock name | 49.49100, 6.58041 |
| medium | Lock 1 — Schleuse Serrig | osm/way/117974146 | auto-disambiguated duplicate lock name | 49.56701, 6.59244 |
| medium | Lock 1 — Schleuse Zeltingen | osm/node/1765228228 | auto-disambiguated duplicate lock name | 49.94860, 7.02335 |
| medium | Lock 1 — Tancarville North Lock | osm/node/2541808026 | auto-disambiguated duplicate lock name | 49.47462, 0.46079 |
| medium | Lock 1 — Tancarville South Lock | osm/node/2541810398 | auto-disambiguated duplicate lock name | 49.47302, 0.45522 |

## Generic waterway tags

Locks linked to coarse OSM waterway values such as lock_gate, canal or river.

Total flagged: **0** · Samples below: **0**

_No sample selected._

## Locks outside France bounds

Coordinates outside the expected France bounding box.

Total flagged: **0** · Samples below: **0**

_No sample selected._

## OSM-only locks without contacts

Single-source OSM locks with no phone or VHF (lower confidence, large volume).

Total flagged: **1816** · Samples below: **80**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| low | 4 Lessines | osm/way/468892791 | single OSM source without phone or VHF | 50.71484, 3.83256 |
| low | Accolay | osm/node/899571596 | single OSM source without phone or VHF | 47.66322, 3.71540 |
| low | alte Schleuse | osm/node/2430055643 | single OSM source without phone or VHF | 49.24688, 6.84039 |
| low | Ancienne Écluse de Denain | osm/node/670498774 | single OSM source without phone or VHF | 50.31867, 3.39022 |
| low | Ancienne écluse de Don | osm/way/233700538 | single OSM source without phone or VHF | 50.55085, 2.91791 |
| low | Ancienne écluse de Méricourt | osm/way/910022003 | single OSM source without phone or VHF | 49.02945, 1.61760 |
| low | Ancienne Écluse de Port Bernalin | osm/node/2934836609 | single OSM source without phone or VHF | 45.91300, 4.81138 |
| low | Ancienne Écluse Triangulaire | osm/node/160689580 | single OSM source without phone or VHF | 50.97169, 2.43182 |
| low | Baldwin's Knob Lock No. 4 | osm/node/306427716 | single OSM source without phone or VHF | 51.06923, -0.50010 |
| low | Bootsschleuse Freudenberg | osm/way/1023895749 | single OSM source without phone or VHF | 49.75392, 9.31788 |
| low | Bootsschleuse Obernau | osm/way/1038974648 | single OSM source without phone or VHF | 49.93390, 9.12906 |
| low | Branges | osm/node/1552310428 | single OSM source without phone or VHF | 46.63763, 5.17768 |
| low | Brewhurst Lock No. 5 | osm/node/304783739 | single OSM source without phone or VHF | 51.07005, -0.51058 |
| low | Brusselsepoortsluis | osm/way/246327474 | single OSM source without phone or VHF | 51.04162, 3.73976 |
| low | Bude Sea Lock | osm/way/893770560 | single OSM source without phone or VHF | 50.82943, -4.55175 |
| low | cluse de Chavelot | osm/node/872561524 | single OSM source without phone or VHF | 48.21624, 6.43880 |
| low | Conca della Fontana | osm/way/538570273 | single OSM source without phone or VHF | 45.66782, 9.47438 |
| low | Conca di Mezzo | osm/way/538580478 | single OSM source without phone or VHF | 45.66834, 9.47656 |
| low | Conca Edison | osm/way/538581625 | single OSM source without phone or VHF | 45.66673, 9.48381 |
| low | Conca in Adda | osm/way/538581620 | single OSM source without phone or VHF | 45.66786, 9.47847 |
| low | Conca Terminale | osm/way/538582749 | single OSM source without phone or VHF | 45.65507, 9.48595 |
| low | Conca Vecchia | osm/way/538570266 | single OSM source without phone or VHF | 45.66802, 9.47244 |
| low | Conchetta | osm/way/538568548 | single OSM source without phone or VHF | 45.67674, 9.46436 |
| low | Cuisery | osm/node/1553684627 | single OSM source without phone or VHF | 46.55919, 5.00781 |
| low | Denderbelle | osm/way/788624119 | single OSM source without phone or VHF | 51.00095, 4.07799 |
| low | Deux Acren | osm/way/1372022046 | single OSM source without phone or VHF | 50.73060, 3.85933 |
| low | Devil's Hole Lock, No. 6 | osm/node/395351744 | single OSM source without phone or VHF | 51.07185, -0.52589 |
| low | Diepenbeek noordersas | osm/node/3073737155 | single OSM source without phone or VHF | 50.93880, 5.43104 |
| low | Drungewick lock No. 3 | osm/node/1695915130 | single OSM source without phone or VHF | 51.06473, -0.48037 |
| low | Écluse 26 | osm/node/247316163 | single OSM source without phone or VHF | 49.09935, 7.08035 |
| low | Écluse 4 Berlaimont | osm/node/671478474 | single OSM source without phone or VHF | 50.20149, 3.81726 |
| low | Écluse 5 Pont-sur-Sambre | osm/node/544857114 | single OSM source without phone or VHF | 50.21826, 3.84698 |
| low | Écluse Barrage de Buzay | osm/node/1571241083 | single OSM source without phone or VHF | 47.21026, -1.82683 |
| low | Écluse Basse de Flavigny-sur-Moselle | osm/node/156783789 | single OSM source without phone or VHF | 48.57871, 6.18101 |
| low | Écluse Basse du Pommier | osm/way/73811795 | single OSM source without phone or VHF | 48.02431, 6.25927 |
| low | Écluse Basse Jean-Melin | osm/way/73811818 | single OSM source without phone or VHF | 48.02213, 6.24605 |
| low | Écluse carnot | osm/node/373273385 | single OSM source without phone or VHF | 50.96333, 1.85736 |
| low | Écluse Caroline n°17 d'Amiens | osm/node/295114667 | single OSM source without phone or VHF | 49.90081, 2.29477 |
| low | Écluse Charles de Gaulle | osm/way/310851328 | single OSM source without phone or VHF | 51.05504, 2.34113 |
| low | Écluse Crille | osm/node/875665173 | single OSM source without phone or VHF | 47.01253, 3.04182 |
| low | Écluse d'Abbeville | osm/node/640446224 | single OSM source without phone or VHF | 50.10906, 1.82023 |
| low | Écluse d'Agen | osm/node/452739672 | single OSM source without phone or VHF | 44.20671, 0.60073 |
| low | Écluse d'Aiguesvives | osm/way/93634566 | single OSM source without phone or VHF | 43.44709, 1.59917 |
| low | Écluse d'Ailly-sur-Somme | osm/node/1899164315 | single OSM source without phone or VHF | 49.92958, 2.20181 |
| low | Écluse d'Ambiévillers | osm/way/73813098 | single OSM source without phone or VHF | 47.97125, 6.15167 |
| low | Écluse d'Ambly | osm/node/950915680 | single OSM source without phone or VHF | 49.01750, 5.44096 |
| low | Écluse d'Amont Fontenoy | osm/way/73812664 | single OSM source without phone or VHF | 47.97797, 6.21407 |
| low | Écluse d’Ampsin-Neuville | osm/way/791914408 | single OSM source without phone or VHF | 50.53292, 5.29362 |
| low | Écluse d'Andenne-Seilles | osm/way/791914405 | single OSM source without phone or VHF | 50.49397, 5.06941 |
| low | Écluse d'Anizy | osm/node/507104560 | single OSM source without phone or VHF | 46.96475, 3.73938 |
| low | Écluse d'Apremont | osm/node/951448866 | single OSM source without phone or VHF | 47.40387, 5.50732 |
| low | Écluse d'Argelliers | osm/way/91560794 | single OSM source without phone or VHF | 43.26761, 2.93904 |
| low | Écluse d'Argens | osm/way/97813424 | single OSM source without phone or VHF | 43.23977, 2.77917 |
| low | Ecluse d'Artaix | osm/way/91970057 | single OSM source without phone or VHF | 46.26820, 4.01375 |
| low | Écluse d'Artel | osm/node/610805258 | single OSM source without phone or VHF | 44.07115, 1.09989 |
| low | Écluse d'Aubigny | osm/node/875617647 | single OSM source without phone or VHF | 47.06819, 3.01400 |
| low | Écluse d'Autièges | osm/node/805818297 | single OSM source without phone or VHF | 44.00689, 0.35544 |
| low | Écluse d'Auvelais | osm/way/791914398 | single OSM source without phone or VHF | 50.45370, 4.62766 |
| low | Écluse d'Avesnières | osm/node/4050879683 | single OSM source without phone or VHF | 48.06068, -0.76304 |
| low | Écluse d'Azy | osm/node/265536301 | single OSM source without phone or VHF | 46.60904, 4.31163 |
| low | Écluse d'Égreville | osm/node/549943495 | single OSM source without phone or VHF | 48.16489, 2.73639 |
| low | Écluse d'Embalans | osm/node/1045604977 | single OSM source without phone or VHF | 43.79770, 1.32996 |
| low | Écluse d'Embourrel | osm/way/93749085 | single OSM source without phone or VHF | 43.36317, 1.77321 |
| low | Écluse d'Épenancourt | osm/node/1750326753 | single OSM source without phone or VHF | 49.82240, 2.93834 |
| low | Écluse d'Épisy | osm/node/559182635 | single OSM source without phone or VHF | 48.33419, 2.78070 |
| low | Écluse d'Erre | osm/node/1075117831 | single OSM source without phone or VHF | 50.19532, 3.25542 |
| low | Écluse d'Espagnette | osm/node/610526516 | single OSM source without phone or VHF | 44.09321, 1.05099 |
| low | Écluse d'Hachette | osm/node/568477781 | single OSM source without phone or VHF | 50.15555, 3.76176 |
| low | Ecluse d'Havré | osm/way/786549463 | single OSM source without phone or VHF | 50.47102, 4.02690 |
| low | Écluse d'Herant | osm/node/2445529758 | single OSM source without phone or VHF | 49.40975, 2.95597 |
| low | Écluse d'Hiéré | osm/node/2437558071 | single OSM source without phone or VHF | 47.83025, -0.17624 |
| low | Écluse d'Hilvern | osm/node/2601357148 | single OSM source without phone or VHF | 48.11440, -2.83147 |
| low | Écluse d'Inor | osm/node/261059930 | single OSM source without phone or VHF | 49.54478, 5.15982 |
| low | Ecluse d'Ittre | osm/node/336194827 | single OSM source without phone or VHF | 50.65171, 4.23286 |
| low | Écluse d'Iwuy | osm/node/958078154 | single OSM source without phone or VHF | 50.23763, 3.30793 |
| low | Ecluse d'Obourg-Wartons | osm/way/785840765 | single OSM source without phone or VHF | 50.47919, 3.98187 |
| low | Écluse d'Offoy | osm/node/2165676383 | single OSM source without phone or VHF | 49.75861, 3.00641 |
| low | Ecluse d'Orléans | osm/node/249539686 | single OSM source without phone or VHF | 47.89811, 1.91780 |
| low | Écluse d'Ormoy | osm/way/81531732 | single OSM source without phone or VHF | 47.88269, 5.97136 |
| low | Écluse d'Orzy | osm/node/1253870858 | single OSM source without phone or VHF | 49.93302, 4.64788 |

# Facilities

## Generic facility names

Fallback names such as Bridge, Facility, Marina with no specific label.

Total flagged: **5985** · Samples below: **100**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| medium | Bridge | osm/way/24012694 | facilityType=bridge; source=osm | 43.30174, -1.97866 |
| medium | Bridge | osm/way/24306448 | facilityType=bridge; source=osm | 42.02721, -1.56073 |
| medium | Bridge | osm/way/24321348 | facilityType=bridge; source=osm | 41.62368, -0.87168 |
| medium | Bridge | osm/way/24322931 | facilityType=bridge; source=osm | 43.39788, -3.81464 |
| medium | Bridge | osm/way/56457534 | facilityType=bridge; source=osm | 41.70864, -2.47330 |
| medium | Bridge | osm/way/60783958 | facilityType=bridge; source=osm | 41.63735, -4.74564 |
| medium | Bridge | osm/way/89618807 | facilityType=bridge; source=osm | 41.90549, -5.03247 |
| medium | Bridge | osm/way/89618809 | facilityType=bridge; source=osm | 41.90640, -5.03418 |
| medium | Bridge | osm/way/113443402 | facilityType=bridge; source=osm | 43.74826, -1.00661 |
| medium | Bridge | osm/way/113797863 | facilityType=bridge; source=osm | 43.37275, -4.69725 |
| medium | Bridge | osm/way/115814686 | facilityType=bridge; source=osm | 43.73981, -1.22614 |
| medium | Bridge | osm/way/118044330 | facilityType=bridge; source=osm | 43.26581, -2.01615 |
| medium | Bridge | osm/way/143296151 | facilityType=bridge; source=osm | 43.24565, -2.85375 |
| medium | Bridge | osm/way/153813988 | facilityType=bridge; source=osm | 42.65046, -0.56070 |
| medium | Bridge | osm/way/164153049 | facilityType=bridge; source=osm | 43.26720, -2.94755 |
| medium | Bridge | osm/way/180831764 | facilityType=bridge; source=osm | 43.24437, -2.92924 |
| medium | Bridge | osm/way/180832554 | facilityType=bridge; source=osm | 43.25245, -2.97242 |
| medium | Bridge | osm/way/183425232 | facilityType=bridge; source=osm | 43.30927, -2.99453 |
| medium | Bridge | osm/way/202131424 | facilityType=bridge; source=osm | 42.79617, -3.76963 |
| medium | Bridge | osm/way/208126946 | facilityType=bridge; source=osm | 43.28497, -1.80342 |
| medium | Bridge | osm/way/208960185 | facilityType=bridge; source=osm | 43.17811, -2.00004 |
| medium | Bridge | osm/way/208960187 | facilityType=bridge; source=osm | 43.18238, -2.00012 |
| medium | Bridge | osm/way/209188301 | facilityType=bridge; source=osm | 43.15604, -0.40532 |
| medium | Bridge | osm/way/239083357 | facilityType=bridge; source=osm | 41.62311, -0.87290 |
| medium | Bridge | osm/way/242415760 | facilityType=bridge; source=osm | 43.26159, -2.01397 |
| medium | Bridge | osm/way/256956726 | facilityType=bridge; source=osm | 41.79308, -0.37603 |
| medium | Bridge | osm/way/258588159 | facilityType=bridge; source=osm | 43.24681, -1.99764 |
| medium | Bridge | osm/way/263264098 | facilityType=bridge; source=osm | 43.21178, -1.81038 |
| medium | Bridge | osm/way/266284835 | facilityType=bridge; source=osm | 42.51911, -1.34916 |
| medium | Bridge | osm/way/266579558 | facilityType=bridge; source=osm | 41.34441, -3.23274 |
| medium | Bridge | osm/way/271430027 | facilityType=bridge; source=osm | 43.20901, -3.11194 |
| medium | Bridge | osm/way/285262378 | facilityType=bridge; source=osm | 42.30636, -2.75498 |
| medium | Bridge | osm/way/366212025 | facilityType=bridge; source=osm | 42.70541, -2.87398 |
| medium | Bridge | osm/way/372495177 | facilityType=bridge; source=osm | 42.62659, -0.31847 |
| medium | Bridge | osm/way/373837190 | facilityType=bridge; source=osm | 43.24572, -3.93723 |
| medium | Bridge | osm/way/382413531 | facilityType=bridge; source=osm | 42.24583, -4.42535 |
| medium | Bridge | osm/way/382439088 | facilityType=bridge; source=osm | 42.40738, -4.29801 |
| medium | Bridge | osm/way/382526755 | facilityType=bridge; source=osm | 42.37201, -4.36378 |
| medium | Bridge | osm/way/382526757 | facilityType=bridge; source=osm | 42.04274, -4.58522 |
| medium | Bridge | osm/way/382553388 | facilityType=bridge; source=osm | 42.33538, -4.33294 |
| medium | Bridge | osm/way/382643402 | facilityType=bridge; source=osm | 42.34646, -4.34583 |
| medium | Bridge | osm/way/382883750 | facilityType=bridge; source=osm | 42.27371, -4.35580 |
| medium | Bridge | osm/way/382886810 | facilityType=bridge; source=osm | 42.25843, -4.37269 |
| medium | Bridge | osm/way/382930686 | facilityType=bridge; source=osm | 41.98830, -4.53716 |
| medium | Bridge | osm/way/382930692 | facilityType=bridge; source=osm | 41.95926, -4.52352 |
| medium | Bridge | osm/way/382968399 | facilityType=bridge; source=osm | 41.92415, -4.52391 |
| medium | Bridge | osm/way/383323014 | facilityType=bridge; source=osm | 41.72730, -4.68084 |
| medium | Bridge | osm/way/384513570 | facilityType=bridge; source=osm | 42.23023, -0.37390 |
| medium | Bridge | osm/way/384513573 | facilityType=bridge; source=osm | 42.22899, -0.37455 |
| medium | Bridge | osm/way/385116699 | facilityType=bridge; source=osm | 42.11129, -4.64237 |
| medium | Bridge | osm/way/385116721 | facilityType=bridge; source=osm | 42.11129, -4.64238 |
| medium | Bridge | osm/way/385116722 | facilityType=bridge; source=osm | 42.10411, -4.64341 |
| medium | Bridge | osm/way/385733023 | facilityType=bridge; source=osm | 42.55376, -4.30839 |
| medium | Bridge | osm/way/386064384 | facilityType=bridge; source=osm | 42.23613, -0.44296 |
| medium | Bridge | osm/way/391436796 | facilityType=bridge; source=osm | 42.25945, -0.44161 |
| medium | Bridge | osm/way/393025189 | facilityType=bridge; source=osm | 42.10424, -0.66873 |
| medium | Bridge | osm/way/393143363 | facilityType=bridge; source=osm | 42.10740, -0.66131 |
| medium | Bridge | osm/way/397248412 | facilityType=bridge; source=osm | 42.84266, -2.52401 |
| medium | Bridge | osm/way/445060426 | facilityType=bridge; source=osm | 42.58208, -0.53927 |
| medium | Bridge | osm/way/450497488 | facilityType=bridge; source=osm | 42.61199, -0.56447 |
| medium | Bridge | osm/way/450498430 | facilityType=bridge; source=osm | 42.62477, -0.55742 |
| medium | Bridge | osm/way/458703688 | facilityType=bridge; source=osm | 42.03719, -4.70812 |
| medium | Bridge | osm/way/464694409 | facilityType=bridge; source=osm | 43.27177, -4.83200 |
| medium | Bridge | osm/way/476671373 | facilityType=bridge; source=osm | 41.66167, -0.94434 |
| medium | Bridge | osm/way/476774824 | facilityType=bridge; source=osm | 42.35372, -4.35173 |
| medium | Bridge | osm/way/476775943 | facilityType=bridge; source=osm | 42.42591, -4.27454 |
| medium | Bridge | osm/way/477588067 | facilityType=bridge; source=osm | 42.30874, -4.33811 |
| medium | Bridge | osm/way/490219145 | facilityType=bridge; source=osm | 42.23261, -2.80829 |
| medium | Bridge | osm/way/500805384 | facilityType=bridge; source=osm | 43.33215, -1.93671 |
| medium | Bridge | osm/way/500805385 | facilityType=bridge; source=osm | 43.33319, -1.94003 |
| medium | Bridge | osm/way/503078222 | facilityType=bridge; source=osm | 43.27408, -2.12413 |
| medium | Bridge | osm/way/577981571 | facilityType=bridge; source=osm | 42.15772, -1.55570 |
| medium | Bridge | osm/way/587591502 | facilityType=bridge; source=osm | 41.62021, -2.22242 |
| medium | Bridge | osm/way/615584247 | facilityType=bridge; source=osm | 42.10424, -0.66873 |
| medium | Bridge | osm/way/615595657 | facilityType=bridge; source=osm | 42.03192, -0.57818 |
| medium | Bridge | osm/way/615698912 | facilityType=bridge; source=osm | 41.97991, -0.54486 |
| medium | Bridge | osm/way/615702490 | facilityType=bridge; source=osm | 41.95869, -0.53930 |
| medium | Bridge | osm/way/615708626 | facilityType=bridge; source=osm | 41.94457, -0.50866 |
| medium | Bridge | osm/way/618942789 | facilityType=bridge; source=osm | 41.95653, -0.36762 |
| medium | Bridge | osm/way/627192456 | facilityType=bridge; source=osm | 41.84574, -2.41893 |
| medium | Bridge | osm/way/641669990 | facilityType=bridge; source=osm | 43.08857, -1.59211 |
| medium | Bridge | osm/way/646582482 | facilityType=bridge; source=osm | 43.08214, -3.00076 |
| medium | Bridge | osm/way/666512198 | facilityType=bridge; source=osm | 42.34069, -3.68510 |
| medium | Bridge | osm/way/677992826 | facilityType=bridge; source=osm | 41.85462, -1.83478 |
| medium | Bridge | osm/way/701885616 | facilityType=bridge; source=osm | 42.85812, -2.60922 |
| medium | Bridge | osm/way/701885619 | facilityType=bridge; source=osm | 42.86384, -2.61945 |
| medium | Bridge | osm/way/701885620 | facilityType=bridge; source=osm | 42.86429, -2.62081 |
| medium | Bridge | osm/way/701885621 | facilityType=bridge; source=osm | 42.86425, -2.62083 |
| medium | Bridge | osm/way/701885624 | facilityType=bridge; source=osm | 42.87096, -2.63289 |
| medium | Bridge | osm/way/701885625 | facilityType=bridge; source=osm | 42.87216, -2.63397 |
| medium | Bridge | osm/way/701885627 | facilityType=bridge; source=osm | 42.87193, -2.63371 |
| medium | Bridge | osm/way/701885628 | facilityType=bridge; source=osm | 42.87191, -2.63381 |
| medium | Bridge | osm/way/701885629 | facilityType=bridge; source=osm | 42.87355, -2.63527 |
| medium | Bridge | osm/way/701885644 | facilityType=bridge; source=osm | 42.87218, -2.63390 |
| medium | Bridge | osm/way/701885645 | facilityType=bridge; source=osm | 42.87211, -2.63403 |
| medium | Bridge | osm/way/701885648 | facilityType=bridge; source=osm | 42.86433, -2.62078 |
| medium | Bridge | osm/way/701885649 | facilityType=bridge; source=osm | 42.86421, -2.62085 |
| medium | Bridge | osm/way/701885652 | facilityType=bridge; source=osm | 42.85479, -2.60915 |
| medium | Bridge | osm/way/701886119 | facilityType=bridge; source=osm | 42.84846, -2.61142 |
| medium | Bridge | osm/way/707995830 | facilityType=bridge; source=osm | 43.13500, -1.72472 |

## Numeric-only facility names

Facilities identified only by a number, often low semantic value.

Total flagged: **222** · Samples below: **100**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| medium | 001 | osm/way/22718776 | facilityType=bridge; category=viaduct | 48.75376, 9.17210 |
| medium | 005182 | osm/way/567818120 | facilityType=bridge; category=viaduct | 50.82791, 3.31994 |
| medium | 005516 | osm/way/1164169287 | facilityType=bridge; category=movable | 50.93182, 3.18397 |
| medium | 062 | osm/way/549332525 | facilityType=bridge; category=viaduct | 51.01803, 5.85859 |
| medium | 062 | osm/way/549332526 | facilityType=bridge; category=viaduct | 51.01803, 5.85854 |
| medium | 063 | osm/way/549429981 | facilityType=bridge; category=viaduct | 50.98184, 5.83307 |
| medium | 063 | osm/way/549727911 | facilityType=bridge; category=viaduct | 50.88749, 5.73862 |
| medium | 063 | osm/way/549727912 | facilityType=bridge; category=viaduct | 50.88750, 5.73856 |
| medium | 063 | osm/way/549727960 | facilityType=bridge; category=viaduct | 50.98162, 5.83347 |
| medium | 063 | osm/way/549727961 | facilityType=bridge; category=viaduct | 50.98164, 5.83343 |
| medium | 064 | osm/way/549986260 | facilityType=bridge; category=viaduct | 50.98903, 5.85214 |
| medium | 064 | osm/way/549986280 | facilityType=bridge; category=viaduct | 50.97008, 5.84566 |
| medium | 064 | osm/way/549986281 | facilityType=bridge; category=viaduct | 50.97009, 5.84561 |
| medium | 064 | osm/way/549986320 | facilityType=bridge; category=viaduct | 50.90287, 5.93809 |
| medium | 064 | osm/way/549986325 | facilityType=bridge; category=viaduct | 50.90285, 5.93805 |
| medium | 067 | osm/way/550298588 | facilityType=bridge; category=viaduct | 50.87868, 5.90762 |
| medium | 067 | osm/way/550298591 | facilityType=bridge; category=viaduct | 50.87870, 5.90755 |
| medium | 067 | osm/way/550298594 | facilityType=bridge; category=viaduct | 50.87375, 5.90044 |
| medium | 067 | osm/way/550298595 | facilityType=bridge; category=viaduct | 50.87373, 5.90048 |
| medium | 067 | osm/way/550298599 | facilityType=bridge; category=viaduct | 50.86379, 5.88478 |
| medium | 067 | osm/way/550298600 | facilityType=bridge; category=viaduct | 50.86376, 5.88481 |
| medium | 069 | osm/way/550686491 | facilityType=bridge; category=viaduct | 50.84696, 5.88787 |
| medium | 070 | osm/way/550298628 | facilityType=bridge; category=viaduct | 50.86726, 5.83601 |
| medium | 070 | osm/way/550298629 | facilityType=bridge; category=viaduct | 50.86723, 5.83597 |
| medium | 070 | osm/way/550298649 | facilityType=bridge; category=viaduct | 50.87328, 5.80167 |
| medium | 070 | osm/way/550298652 | facilityType=bridge; category=viaduct | 50.87325, 5.80167 |
| medium | 1 | osm/way/1248871359 | facilityType=bridge; category=viaduct | 46.84046, -0.77320 |
| medium | 1 | osm/node/6775526361 | facilityType=bridge; category=bridge | 50.85180, 5.69460 |
| medium | 1 | osm/way/26435587 | facilityType=bridge; category=viaduct | 49.61389, 6.13716 |
| medium | 1 | osm/way/37786035 | facilityType=bridge; category=viaduct | 49.61230, 6.13917 |
| medium | 1 | osm/way/49916335 | facilityType=bridge; category=viaduct | 49.60786, 6.13926 |
| medium | 1 | osm/way/172705747 | facilityType=bridge; category=viaduct | 49.60788, 6.13922 |
| medium | 1 | osm/way/172705753 | facilityType=bridge; category=viaduct | 49.61563, 6.13411 |
| medium | 1 | osm/way/172705754 | facilityType=bridge; category=viaduct | 49.61565, 6.13416 |
| medium | 1 | osm/way/840229557 | facilityType=bridge; category=viaduct | 49.61228, 6.13913 |
| medium | 1 | osm/way/840229558 | facilityType=bridge; category=viaduct | 49.61391, 6.13719 |
| medium | 1 | osm/way/1505124388 | facilityType=bridge; category=viaduct | 49.61090, 6.14055 |
| medium | 1 | osm/way/1505124389 | facilityType=bridge; category=viaduct | 49.61090, 6.14060 |
| medium | 11 | osm/way/1082930136 | facilityType=bridge; category=viaduct | 45.54811, 9.32518 |
| medium | 11 | osm/way/1327893830 | facilityType=bridge; category=viaduct | 45.51749, 9.44020 |
| medium | 12 | osm/way/1327893829 | facilityType=bridge; category=viaduct | 45.51525, 9.44033 |
| medium | 134 | osm/way/1096314857 | facilityType=bridge; category=viaduct | 45.56419, 9.32272 |
| medium | 135 | osm/way/1096314856 | facilityType=bridge; category=viaduct | 45.56683, 9.33639 |
| medium | 136 | osm/way/1096314851 | facilityType=bridge; category=viaduct | 45.56704, 9.34198 |
| medium | 137 | osm/way/1096308922 | facilityType=bridge; category=viaduct | 45.56780, 9.34686 |
| medium | 139 | osm/way/1096307055 | facilityType=bridge; category=viaduct | 45.57154, 9.37260 |
| medium | 140 | osm/way/1096307052 | facilityType=bridge; category=viaduct | 45.57274, 9.38035 |
| medium | 155 | osm/way/152542353 | facilityType=bridge; category=viaduct | 46.42625, 6.20195 |
| medium | 2 | osm/way/1099346759 | facilityType=bridge; category=viaduct | 45.51337, 9.42500 |
| medium | 2 | osm/way/23058067 | facilityType=bridge; category=viaduct | 47.54420, 7.57811 |
| medium | 2 | osm/way/23074896 | facilityType=bridge; category=viaduct | 47.54411, 7.57810 |
| medium | 2 | osm/node/6775526362 | facilityType=bridge; category=bridge | 50.85182, 5.69512 |
| medium | 204000 | osm/way/55196099 | facilityType=bridge; category=viaduct | 49.52594, 5.35238 |
| medium | 210 | osm/way/27351139 | facilityType=bridge; category=viaduct | 46.95807, 6.82979 |
| medium | 240 | osm/way/35921048 | facilityType=bridge; category=viaduct | 47.36631, 7.16948 |
| medium | 250 | osm/way/128416963 | facilityType=bridge; category=viaduct | 46.82603, 7.16750 |
| medium | 250 | osm/way/193644572 | facilityType=bridge; category=viaduct | 46.82601, 7.16754 |
| medium | 3 | osm/way/1099346764 | facilityType=bridge; category=viaduct | 45.51480, 9.43034 |
| medium | 3 | osm/way/1248871361 | facilityType=bridge; category=viaduct | 46.83946, -0.77398 |
| medium | 3 | osm/node/2598342008 | facilityType=bridge; category=bridge | 50.85185, 5.69593 |
| medium | 3 | osm/way/220940361 | facilityType=bridge; category=viaduct | 49.60783, 6.13936 |
| medium | 3 | osm/way/660703222 | facilityType=bridge; category=viaduct | 49.60781, 6.13942 |
| medium | 300 | osm/way/8590226 | facilityType=bridge; category=viaduct | 46.53862, 7.67126 |
| medium | 300 | osm/way/28770169 | facilityType=bridge; category=viaduct | 46.57524, 7.65442 |
| medium | 300 | osm/way/163513071 | facilityType=bridge; category=viaduct | 46.32302, 7.81370 |
| medium | 300 | osm/way/163513074 | facilityType=bridge; category=viaduct | 46.32298, 7.81371 |
| medium | 300 | osm/way/166597804 | facilityType=bridge; category=viaduct | 46.31384, 7.87865 |
| medium | 300 | osm/way/166597805 | facilityType=bridge; category=viaduct | 46.31387, 7.87866 |
| medium | 300 | osm/way/166603008 | facilityType=bridge; category=viaduct | 46.32217, 7.77418 |
| medium | 300 | osm/way/166603009 | facilityType=bridge; category=viaduct | 46.32214, 7.77416 |
| medium | 300 | osm/way/174153832 | facilityType=bridge; category=viaduct | 46.57513, 7.65435 |
| medium | 300 | osm/way/174467794 | facilityType=bridge; category=viaduct | 46.53715, 7.67181 |
| medium | 300 | osm/way/174472203 | facilityType=bridge; category=viaduct | 46.53861, 7.67121 |
| medium | 300 | osm/way/174472286 | facilityType=bridge; category=viaduct | 46.53713, 7.67175 |
| medium | 300 | osm/way/1389046146 | facilityType=bridge; category=viaduct | 46.53817, 7.67131 |
| medium | 309 | osm/way/550491269 | facilityType=bridge; category=viaduct | 50.89136, 6.04283 |
| medium | 309 | osm/way/550686438 | facilityType=bridge; category=viaduct | 50.85762, 6.04552 |
| medium | 309 | osm/way/550686469 | facilityType=bridge; category=viaduct | 50.83158, 5.98693 |
| medium | 321000 | osm/way/207286022 | facilityType=bridge; category=viaduct | 49.78249, 1.97913 |
| medium | 334900 | osm/way/119199306 | facilityType=bridge; category=viaduct | 48.90444, 2.28577 |
| medium | 341315 | osm/way/126020377 | facilityType=bridge; category=movable | 49.48791, 0.18553 |
| medium | 3422 | osm/way/36881063 | facilityType=bridge; category=viaduct | 49.54036, 8.14393 |
| medium | 3422 | osm/way/1071553671 | facilityType=bridge; category=viaduct | 49.54036, 8.14393 |
| medium | 3740 | osm/way/28057420 | facilityType=bridge; category=viaduct | 50.34126, 8.75814 |
| medium | 3742 | osm/way/25939368 | facilityType=bridge; category=viaduct | 50.23689, 8.87430 |
| medium | 3742 | osm/way/109876534 | facilityType=bridge; category=viaduct | 50.23687, 8.87425 |
| medium | 4 | osm/node/2598342009 | facilityType=bridge; category=bridge | 50.85187, 5.69669 |
| medium | 4036 | osm/way/149948459 | facilityType=bridge; category=movable | 49.49897, 8.45668 |
| medium | 4113 | osm/way/28323149 | facilityType=bridge; category=viaduct | 49.53052, 9.06419 |
| medium | 420000 | osm/way/428874548 | facilityType=bridge; category=viaduct | 48.50661, -2.75945 |
| medium | 4250 | osm/way/23657830 | facilityType=bridge; category=viaduct | 48.21424, 8.23104 |
| medium | 4250 | osm/way/115091799 | facilityType=bridge; category=viaduct | 48.21422, 8.23100 |
| medium | 4402 | osm/way/36878119 | facilityType=bridge; category=viaduct | 47.60941, 8.23376 |
| medium | 4403 | osm/way/32902960 | facilityType=bridge; category=viaduct | 47.80086, 8.49616 |
| medium | 4410 | osm/way/35142100 | facilityType=bridge; category=viaduct | 47.59811, 7.65635 |
| medium | 469 | osm/way/26192017 | facilityType=bridge; category=viaduct | 46.75604, 8.00892 |
| medium | 470000 | osm/way/80519778 | facilityType=bridge; category=viaduct | 48.21498, -4.08980 |
| medium | 4950 | osm/way/24079934 | facilityType=bridge; category=viaduct | 49.20301, 9.49458 |
| medium | 500 | osm/way/28150440 | facilityType=bridge; category=viaduct | 47.46646, 7.85807 |
| medium | 500 | osm/way/181133575 | facilityType=bridge; category=viaduct | 47.46644, 7.85805 |

## Nearby duplicate bridges

Bridge records within 80 m sharing the same normalized name.

Total flagged: **100** · Samples below: **100**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| high | 062 | osm/way/549332525 / osm/way/549332526 | 4 m apart | 51.01803, 5.85859 |
| high | 063 | osm/way/549429981 / osm/way/549727960 | 38 m apart | 50.98184, 5.83307 |
| high | 063 | osm/way/549429981 / osm/way/549727961 | 34 m apart | 50.98184, 5.83307 |
| high | 063 | osm/way/549727911 / osm/way/549727912 | 4 m apart | 50.88749, 5.73862 |
| high | 063 | osm/way/549727960 / osm/way/549727961 | 4 m apart | 50.98162, 5.83347 |
| high | 064 | osm/way/549986280 / osm/way/549986281 | 4 m apart | 50.97008, 5.84566 |
| high | 064 | osm/way/549986320 / osm/way/549986325 | 4 m apart | 50.90287, 5.93809 |
| high | 067 | osm/way/550298588 / osm/way/550298591 | 5 m apart | 50.87868, 5.90762 |
| high | 067 | osm/way/550298594 / osm/way/550298595 | 4 m apart | 50.87375, 5.90044 |
| high | 067 | osm/way/550298599 / osm/way/550298600 | 4 m apart | 50.86379, 5.88478 |
| high | 070 | osm/way/550298628 / osm/way/550298629 | 4 m apart | 50.86726, 5.83601 |
| high | 070 | osm/way/550298649 / osm/way/550298652 | 3 m apart | 50.87328, 5.80167 |
| high | 1 | osm/way/26435587 / osm/way/840229558 | 4 m apart | 49.61389, 6.13716 |
| high | 1 | osm/way/37786035 / osm/way/840229557 | 3 m apart | 49.61230, 6.13917 |
| high | 1 | osm/way/49916335 / osm/way/172705747 | 4 m apart | 49.60786, 6.13926 |
| high | 1 | osm/way/172705753 / osm/way/172705754 | 4 m apart | 49.61563, 6.13411 |
| high | 1 | osm/way/1505124388 / osm/way/1505124389 | 4 m apart | 49.61090, 6.14055 |
| high | 2 | osm/way/23058067 / osm/way/23074896 | 9 m apart | 47.54420, 7.57811 |
| high | 24-hallen | osm/way/313868103 / osm/way/314156923 | 4 m apart | 50.34182, 8.75789 |
| high | 24-hallen | osm/way/313868103 / osm/way/654263393 | 2 m apart | 50.34182, 8.75789 |
| high | 24-hallen | osm/way/314156923 / osm/way/654263393 | 2 m apart | 50.34183, 8.75784 |
| high | 250 | osm/way/128416963 / osm/way/193644572 | 4 m apart | 46.82603, 7.16750 |
| high | 3 | osm/way/220940361 / osm/way/660703222 | 5 m apart | 49.60783, 6.13936 |
| high | 300 | osm/way/8590226 / osm/way/174472203 | 4 m apart | 46.53862, 7.67126 |
| medium | 300 | osm/way/8590226 / osm/way/1389046146 | 51 m apart | 46.53862, 7.67126 |
| high | 300 | osm/way/28770169 / osm/way/174153832 | 13 m apart | 46.57524, 7.65442 |
| high | 300 | osm/way/163513071 / osm/way/163513074 | 4 m apart | 46.32302, 7.81370 |
| high | 300 | osm/way/166597804 / osm/way/166597805 | 4 m apart | 46.31384, 7.87865 |
| high | 300 | osm/way/166603008 / osm/way/166603009 | 4 m apart | 46.32217, 7.77418 |
| high | 300 | osm/way/174467794 / osm/way/174472286 | 4 m apart | 46.53715, 7.67181 |
| medium | 300 | osm/way/174472203 / osm/way/1389046146 | 51 m apart | 46.53861, 7.67121 |
| high | 3422 | osm/way/36881063 / osm/way/1071553671 | 0 m apart | 49.54036, 8.14393 |
| high | 3742 | osm/way/25939368 / osm/way/109876534 | 4 m apart | 50.23689, 8.87430 |
| high | 4250 | osm/way/23657830 / osm/way/115091799 | 4 m apart | 48.21424, 8.23104 |
| high | 500 | osm/way/28150440 / osm/way/181133575 | 4 m apart | 47.46646, 7.85807 |
| medium | 514300 | osm/way/140371303 / osm/way/140371311 | 66 m apart | 47.20257, -1.54576 |
| medium | 514300 | osm/way/140371303 / osm/way/140371312 | 57 m apart | 47.20257, -1.54576 |
| medium | 514300 | osm/way/140371303 / osm/way/140371315 | 68 m apart | 47.20257, -1.54576 |
| high | 514300 | osm/way/140371303 / osm/way/141601397 | 49 m apart | 47.20257, -1.54576 |
| high | 514300 | osm/way/140371303 / osm/way/331815442 | 9 m apart | 47.20257, -1.54576 |
| high | 514300 | osm/way/140371311 / osm/way/140371312 | 9 m apart | 47.20275, -1.54493 |
| medium | 514300 | osm/way/140371311 / osm/way/331815442 | 74 m apart | 47.20275, -1.54493 |
| medium | 514300 | osm/way/140371312 / osm/way/331815442 | 66 m apart | 47.20270, -1.54503 |
| high | 514300 | osm/way/140371315 / osm/way/141601397 | 18 m apart | 47.20232, -1.54658 |
| medium | 514300 | osm/way/140371315 / osm/way/331815442 | 59 m apart | 47.20232, -1.54658 |
| high | 514300 | osm/way/141601397 / osm/way/331815442 | 41 m apart | 47.20238, -1.54636 |
| high | 570000 | osm/way/273845604 / osm/way/273845610 | 33 m apart | 44.82934, -0.55460 |
| high | 570000 | osm/way/273845604 / osm/way/273845620 | 50 m apart | 44.82934, -0.55460 |
| high | 570000 | osm/way/273845604 / osm/way/273845623 | 32 m apart | 44.82934, -0.55460 |
| medium | 570000 | osm/way/273845604 / osm/way/336258490 | 53 m apart | 44.82934, -0.55460 |
| high | 570000 | osm/way/273845604 / osm/way/459080630 | 28 m apart | 44.82934, -0.55460 |
| high | 570000 | osm/way/273845604 / osm/way/991636814 | 24 m apart | 44.82934, -0.55460 |
| high | 570000 | osm/way/273845610 / osm/way/273845620 | 17 m apart | 44.82958, -0.55436 |
| high | 570000 | osm/way/273845610 / osm/way/273845623 | 2 m apart | 44.82958, -0.55436 |
| high | 570000 | osm/way/273845610 / osm/way/336258490 | 21 m apart | 44.82958, -0.55436 |
| medium | 570000 | osm/way/273845610 / osm/way/426114270 | 62 m apart | 44.82958, -0.55436 |
| medium | 570000 | osm/way/273845610 / osm/way/459080630 | 55 m apart | 44.82958, -0.55436 |
| medium | 570000 | osm/way/273845610 / osm/way/991636814 | 54 m apart | 44.82958, -0.55436 |
| medium | 570000 | osm/way/273845610 / osm/way/1161397771 | 59 m apart | 44.82958, -0.55436 |
| high | 570000 | osm/way/273845620 / osm/way/273845623 | 17 m apart | 44.82970, -0.55425 |
| high | 570000 | osm/way/273845620 / osm/way/336258490 | 9 m apart | 44.82970, -0.55425 |
| high | 570000 | osm/way/273845620 / osm/way/426114270 | 46 m apart | 44.82970, -0.55425 |
| medium | 570000 | osm/way/273845620 / osm/way/459080630 | 71 m apart | 44.82970, -0.55425 |
| medium | 570000 | osm/way/273845620 / osm/way/991636814 | 71 m apart | 44.82970, -0.55425 |
| high | 570000 | osm/way/273845620 / osm/way/1161397771 | 43 m apart | 44.82970, -0.55425 |
| high | 570000 | osm/way/273845623 / osm/way/336258490 | 23 m apart | 44.82958, -0.55439 |
| medium | 570000 | osm/way/273845623 / osm/way/426114270 | 63 m apart | 44.82958, -0.55439 |
| medium | 570000 | osm/way/273845623 / osm/way/459080630 | 55 m apart | 44.82958, -0.55439 |
| medium | 570000 | osm/way/273845623 / osm/way/991636814 | 54 m apart | 44.82958, -0.55439 |
| medium | 570000 | osm/way/273845623 / osm/way/1161397771 | 59 m apart | 44.82958, -0.55439 |
| high | 570000 | osm/way/336258490 / osm/way/426114270 | 45 m apart | 44.82968, -0.55414 |
| medium | 570000 | osm/way/336258490 / osm/way/459080630 | 72 m apart | 44.82968, -0.55414 |
| medium | 570000 | osm/way/336258490 / osm/way/991636814 | 72 m apart | 44.82968, -0.55414 |
| high | 570000 | osm/way/336258490 / osm/way/1161397771 | 44 m apart | 44.82968, -0.55414 |
| high | 570000 | osm/way/426114270 / osm/way/459080631 | 41 m apart | 44.83007, -0.55400 |
| high | 570000 | osm/way/426114270 / osm/way/1161397771 | 9 m apart | 44.83007, -0.55400 |
| high | 570000 | osm/way/459080630 / osm/way/991636814 | 8 m apart | 44.82909, -0.55452 |
| high | 570000 | osm/way/459080631 / osm/way/1161397771 | 43 m apart | 44.83043, -0.55387 |
| high | 600 | osm/way/25866905 / osm/way/254706787 | 4 m apart | 46.76960, 8.67342 |
| high | 6f | osm/way/148565636 / osm/way/182744327 | 3 m apart | 49.49188, 5.97669 |
| high | 7 | osm/way/179420612 / osm/way/179420614 | 5 m apart | 49.57299, 6.00043 |
| medium | 702 | osm/way/550100510 / osm/way/1227037838 | 66 m apart | 47.60904, 8.23446 |
| high | 711 | osm/way/30601843 / osm/way/106933973 | 4 m apart | 47.38845, 8.50581 |
| high | 722000 | osm/way/495469871 / osm/way/495469872 | 26 m apart | 44.54281, 3.27805 |
| medium | 730 | osm/way/38961577 / osm/way/848157424 | 71 m apart | 47.24003, 8.78642 |
| high | 730 | osm/way/38961577 / osm/way/1148662543 | 40 m apart | 47.24003, 8.78642 |
| high | 745 | osm/way/24593707 / osm/way/91305918 | 4 m apart | 47.41117, 8.61462 |
| high | 751 | osm/way/25951339 / osm/way/107178141 | 7 m apart | 47.38646, 8.52379 |
| medium | 751 | osm/way/107178132 / osm/way/107178143 | 67 m apart | 47.38345, 8.52086 |
| high | 751 | osm/way/107178132 / osm/way/107178150 | 39 m apart | 47.38345, 8.52086 |
| high | 751 | osm/way/107178132 / osm/way/107178158 | 36 m apart | 47.38345, 8.52086 |
| high | 751 | osm/way/107178143 / osm/way/107178150 | 35 m apart | 47.38405, 8.52076 |
| medium | 751 | osm/way/107178150 / osm/way/107178158 | 71 m apart | 47.38379, 8.52102 |
| high | 755 | osm/way/107178131 / osm/way/107178135 | 29 m apart | 47.38384, 8.52082 |
| medium | 755 | osm/way/107178131 / osm/way/107178147 | 78 m apart | 47.38384, 8.52082 |
| high | 755 | osm/way/107178147 / osm/way/107178152 | 14 m apart | 47.38316, 8.52102 |
| medium | 760 | osm/way/102997056 / osm/way/102997084 | 59 m apart | 47.39455, 8.51316 |
| high | 850 | osm/way/8061704 / osm/way/99053818 | 4 m apart | 47.40370, 9.32217 |
| high | 850 | osm/way/20850146 / osm/way/194703655 | 4 m apart | 47.43363, 9.13068 |
| high | 870 | osm/way/93587615 / osm/way/230698919 | 8 m apart | 47.37969, 9.22817 |

## Repeated bridge names

Named bridges appearing 4 times or more (possible duplication or over-split OSM ways).

Total flagged: **80** · Samples below: **80**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| medium | autostrada dei fiori | autostrada dei fiori | 114 bridge records share this normalized name |  |
| medium | lgv bordeaux-toulouse | lgv bordeaux-toulouse | 112 bridge records share this normalized name |  |
| medium | cornish main line | cornish main line | 67 bridge records share this normalized name |  |
| medium | ligne de paris-austerlitz a bordeaux-saint-jean | ligne de paris-austerlitz a bordeaux-saint-jean | 53 bridge records share this normalized name |  |
| medium | euskal y | euskal y | 44 bridge records share this normalized name |  |
| medium | lgv dax-espagne | lgv dax-espagne | 44 bridge records share this normalized name |  |
| medium | ligne de combs-la-ville a saint-louis | ligne de combs-la-ville a saint-louis | 42 bridge records share this normalized name |  |
| medium | autostrada dei trafori | autostrada dei trafori | 33 bridge records share this normalized name |  |
| medium | ligne de saint-germain-des-fosses a nimes-courbessac | ligne de saint-germain-des-fosses a nimes-courbessac | 31 bridge records share this normalized name |  |
| medium | ligne des aubrais - orleans a montauban-ville-bourbon | ligne des aubrais - orleans a montauban-ville-bourbon | 30 bridge records share this normalized name |  |
| medium | petite ceinture de charleroi | petite ceinture de charleroi | 29 bridge records share this normalized name |  |
| medium | l nia d alta velocitat madrid - zaragoza - barcelona - frontera francesa | l nia d alta velocitat madrid - zaragoza - barcelona - frontera francesa | 28 bridge records share this normalized name |  |
| medium | lgv bordeaux-toulouse dax | lgv bordeaux-toulouse dax | 27 bridge records share this normalized name |  |
| medium | lgv bordeaux-dax | lgv bordeaux-dax | 26 bridge records share this normalized name |  |
| medium | canal de manosque | canal de manosque | 25 bridge records share this normalized name |  |
| medium | canal de castilla | canal de castilla | 24 bridge records share this normalized name |  |
| medium | ligne miramas - l estaque via port-de-bouc | ligne miramas - l estaque via port-de-bouc | 24 bridge records share this normalized name |  |
| medium | ferrovia torino-savona | ferrovia torino-savona | 23 bridge records share this normalized name |  |
| medium | autostrada la verdemare | autostrada la verdemare | 22 bridge records share this normalized name |  |
| medium | la transeuropeenne | la transeuropeenne | 22 bridge records share this normalized name |  |
| medium | autov a mudejar | autov a mudejar | 21 bridge records share this normalized name |  |
| medium | ancien canal du verdon | ancien canal du verdon | 20 bridge records share this normalized name |  |
| medium | a2 | a2 | 19 bridge records share this normalized name |  |
| medium | autoroute des titans | autoroute des titans | 19 bridge records share this normalized name |  |
| medium | la provencale | la provencale | 19 bridge records share this normalized name |  |
| medium | ligne de niversac a agen | ligne de niversac a agen | 19 bridge records share this normalized name |  |
| medium | a 86 | a 86 | 18 bridge records share this normalized name |  |
| medium | canal de marseille | canal de marseille | 18 bridge records share this normalized name |  |
| medium | cavo panizzina | cavo panizzina | 18 bridge records share this normalized name |  |
| medium | l nea de alta velocidad venta de ba os-le n | l nea de alta velocidad venta de ba os-le n | 18 bridge records share this normalized name |  |
| medium | tangenziale est | tangenziale est | 18 bridge records share this normalized name |  |
| medium | canal del cinca | canal del cinca | 17 bridge records share this normalized name |  |
| medium | ligne de lyon-perrache a marseille-saint-charles | ligne de lyon-perrache a marseille-saint-charles | 17 bridge records share this normalized name |  |
| medium | 870 | 870 | 16 bridge records share this normalized name |  |
| medium | autoroute du soleil | autoroute du soleil | 16 bridge records share this normalized name |  |
| medium | ferrovia cuneo-ventimiglia | ferrovia cuneo-ventimiglia | 16 bridge records share this normalized name |  |
| medium | ligne de paris-lyon a marseille-saint-charles | ligne de paris-lyon a marseille-saint-charles | 16 bridge records share this normalized name |  |
| medium | metro rennes ligne b | metro rennes ligne b | 16 bridge records share this normalized name |  |
| medium | a5 | a5 | 15 bridge records share this normalized name |  |
| medium | e17 | e17 | 15 bridge records share this normalized name |  |
| medium | ligne de paris-saint-lazare au havre | ligne de paris-saint-lazare au havre | 15 bridge records share this normalized name |  |
| medium | canal de la gravona | canal de la gravona | 14 bridge records share this normalized name |  |
| medium | cavetto busca | cavetto busca | 14 bridge records share this normalized name |  |
| medium | cavo distretto parona | cavo distretto parona | 14 bridge records share this normalized name |  |
| medium | cavo distretto pernate | cavo distretto pernate | 14 bridge records share this normalized name |  |
| medium | ligne de beziers a neussargues | ligne de beziers a neussargues | 14 bridge records share this normalized name |  |
| medium | ligne de marseille-st-charles a vintimille | ligne de marseille-st-charles a vintimille | 14 bridge records share this normalized name |  |
| medium | 300 | 300 | 13 bridge records share this normalized name |  |
| medium | a 1 | a 1 | 13 bridge records share this normalized name |  |
| medium | cavi distretto borgolavezzaro ponente | cavi distretto borgolavezzaro ponente | 13 bridge records share this normalized name |  |
| medium | 1 | 1 | 12 bridge records share this normalized name |  |
| medium | 570000 | 570000 | 12 bridge records share this normalized name |  |
| medium | autov a del duero | autov a del duero | 12 bridge records share this normalized name |  |
| medium | canal de la vallee des baux | canal de la vallee des baux | 12 bridge records share this normalized name |  |
| medium | cavo distretto cavo boschi | cavo distretto cavo boschi | 12 bridge records share this normalized name |  |
| medium | cavo distretto grande di confienza | cavo distretto grande di confienza | 12 bridge records share this normalized name |  |
| medium | cavo lorini | cavo lorini | 12 bridge records share this normalized name |  |
| medium | cavo mensa | cavo mensa | 12 bridge records share this normalized name |  |
| medium | dampfbahn leverkusen e v | dampfbahn leverkusen e v | 12 bridge records share this normalized name |  |
| medium | ligne de chartres a bordeaux-saint-jean | ligne de chartres a bordeaux-saint-jean | 12 bridge records share this normalized name |  |
| medium | ligne de paris-est a mulhouse-ville | ligne de paris-est a mulhouse-ville | 12 bridge records share this normalized name |  |
| medium | m 201 | m 201 | 12 bridge records share this normalized name |  |
| medium | strada statale 33 del sempione | strada statale 33 del sempione | 12 bridge records share this normalized name |  |
| medium | a4 | a4 | 11 bridge records share this normalized name |  |
| medium | acequia de santa quiter a | acequia de santa quiter a | 11 bridge records share this normalized name |  |
| medium | aqueduc de la vanne | aqueduc de la vanne | 11 bridge records share this normalized name |  |
| medium | autoroute de treves | autoroute de treves | 11 bridge records share this normalized name |  |
| medium | autoroute roi baudouin | autoroute roi baudouin | 11 bridge records share this normalized name |  |
| medium | cavo distretto grande di rosasco | cavo distretto grande di rosasco | 11 bridge records share this normalized name |  |
| medium | cavo montemoro | cavo montemoro | 11 bridge records share this normalized name |  |
| medium | cavo san cassiano | cavo san cassiano | 11 bridge records share this normalized name |  |
| medium | ferrovia succursale dei giovi | ferrovia succursale dei giovi | 11 bridge records share this normalized name |  |
| medium | ligne a | ligne a | 11 bridge records share this normalized name |  |
| medium | ligne de paris-montparnasse a brest | ligne de paris-montparnasse a brest | 11 bridge records share this normalized name |  |
| medium | a79 | a79 | 10 bridge records share this normalized name |  |
| medium | canal de la siagne | canal de la siagne | 10 bridge records share this normalized name |  |
| medium | cavo bella venezia | cavo bella venezia | 10 bridge records share this normalized name |  |
| medium | cavo dei dossi | cavo dei dossi | 10 bridge records share this normalized name |  |
| medium | cavo distretto cassolnovo sud ovest | cavo distretto cassolnovo sud ovest | 10 bridge records share this normalized name |  |
| medium | cavo distretto cavo cecconi | cavo distretto cavo cecconi | 10 bridge records share this normalized name |  |

## Exact coordinate duplicates

Different facility records within 5 m of each other.

Total flagged: **100** · Samples below: **100**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| high | all | osm/way/549332525 / osm/way/549332526 | 4 m apart; exact or near-exact coordinate duplicate | 51.01803, 5.85859 |
| high | all | osm/way/549727911 / osm/way/549727912 | 4 m apart; exact or near-exact coordinate duplicate | 50.88749, 5.73862 |
| high | all | osm/way/549727960 / osm/way/549727961 | 4 m apart; exact or near-exact coordinate duplicate | 50.98162, 5.83347 |
| high | all | osm/way/549986280 / osm/way/549986281 | 4 m apart; exact or near-exact coordinate duplicate | 50.97008, 5.84566 |
| high | all | osm/way/549986320 / osm/way/549986325 | 4 m apart; exact or near-exact coordinate duplicate | 50.90287, 5.93809 |
| high | all | osm/way/550298594 / osm/way/550298595 | 4 m apart; exact or near-exact coordinate duplicate | 50.87375, 5.90044 |
| high | all | osm/way/550298599 / osm/way/550298600 | 4 m apart; exact or near-exact coordinate duplicate | 50.86379, 5.88478 |
| high | all | osm/way/550298628 / osm/way/550298629 | 4 m apart; exact or near-exact coordinate duplicate | 50.86726, 5.83601 |
| high | all | osm/way/550298649 / osm/way/550298652 | 3 m apart; exact or near-exact coordinate duplicate | 50.87328, 5.80167 |
| high | all | osm/way/549821893 / osm/node/5910223306 | 2 m apart; exact or near-exact coordinate duplicate | 50.85871, 5.69684 |
| high | all | osm/way/26435587 / osm/way/840229558 | 4 m apart; exact or near-exact coordinate duplicate | 49.61389, 6.13716 |
| high | all | osm/way/37786035 / osm/way/840229557 | 3 m apart; exact or near-exact coordinate duplicate | 49.61230, 6.13917 |
| high | all | osm/way/49916335 / osm/way/172705747 | 4 m apart; exact or near-exact coordinate duplicate | 49.60786, 6.13926 |
| high | all | osm/way/49916335 / osm/way/576297593 | 4 m apart; exact or near-exact coordinate duplicate | 49.60786, 6.13926 |
| high | all | osm/way/172705753 / osm/way/172705754 | 4 m apart; exact or near-exact coordinate duplicate | 49.61563, 6.13411 |
| high | all | osm/way/1505124388 / osm/way/1505124389 | 4 m apart; exact or near-exact coordinate duplicate | 49.61090, 6.14055 |
| high | all | osm/way/1082930136 / osm/way/1096317813 | 0 m apart; exact or near-exact coordinate duplicate | 45.54811, 9.32518 |
| high | all | osm/way/1096314856 / osm/way/161308311 | 3 m apart; exact or near-exact coordinate duplicate | 45.56683, 9.33639 |
| high | all | osm/way/1096307052 / osm/way/130869210 | 5 m apart; exact or near-exact coordinate duplicate | 45.57274, 9.38035 |
| high | all | osm/way/313868103 / osm/way/314156923 | 4 m apart; exact or near-exact coordinate duplicate | 50.34182, 8.75789 |
| high | all | osm/way/313868103 / osm/way/654263393 | 2 m apart; exact or near-exact coordinate duplicate | 50.34182, 8.75789 |
| high | all | osm/way/314156923 / osm/way/654263393 | 2 m apart; exact or near-exact coordinate duplicate | 50.34183, 8.75784 |
| high | all | osm/way/128416963 / osm/way/193644572 | 4 m apart; exact or near-exact coordinate duplicate | 46.82603, 7.16750 |
| high | all | osm/way/220940361 / osm/way/660703222 | 5 m apart; exact or near-exact coordinate duplicate | 49.60783, 6.13936 |
| high | all | osm/way/220940361 / osm/way/576297593 | 4 m apart; exact or near-exact coordinate duplicate | 49.60783, 6.13936 |
| high | all | osm/way/8590226 / osm/way/174472203 | 4 m apart; exact or near-exact coordinate duplicate | 46.53862, 7.67126 |
| high | all | osm/way/163513071 / osm/way/163513074 | 4 m apart; exact or near-exact coordinate duplicate | 46.32302, 7.81370 |
| high | all | osm/way/166597804 / osm/way/166597805 | 4 m apart; exact or near-exact coordinate duplicate | 46.31384, 7.87865 |
| high | all | osm/way/166597804 / osm/way/451750285 | 3 m apart; exact or near-exact coordinate duplicate | 46.31384, 7.87865 |
| high | all | osm/way/166597805 / osm/way/451750285 | 2 m apart; exact or near-exact coordinate duplicate | 46.31387, 7.87866 |
| high | all | osm/way/166603008 / osm/way/166603009 | 4 m apart; exact or near-exact coordinate duplicate | 46.32217, 7.77418 |
| high | all | osm/way/166603008 / osm/way/451761302 | 1 m apart; exact or near-exact coordinate duplicate | 46.32217, 7.77418 |
| high | all | osm/way/166603009 / osm/way/451761302 | 3 m apart; exact or near-exact coordinate duplicate | 46.32214, 7.77416 |
| high | all | osm/way/174467794 / osm/way/174472286 | 4 m apart; exact or near-exact coordinate duplicate | 46.53715, 7.67181 |
| high | all | osm/way/207286022 / osm/way/207286024 | 4 m apart; exact or near-exact coordinate duplicate | 49.78249, 1.97913 |
| high | all | osm/way/36881063 / osm/way/1071553671 | 0 m apart; exact or near-exact coordinate duplicate | 49.54036, 8.14393 |
| high | all | osm/way/28057420 / osm/way/1448444575 | 1 m apart; exact or near-exact coordinate duplicate | 50.34126, 8.75814 |
| high | all | osm/way/25939368 / osm/way/109876534 | 4 m apart; exact or near-exact coordinate duplicate | 50.23689, 8.87430 |
| high | all | osm/way/25939368 / osm/way/617461626 | 2 m apart; exact or near-exact coordinate duplicate | 50.23689, 8.87430 |
| high | all | osm/way/109876534 / osm/way/617461626 | 2 m apart; exact or near-exact coordinate duplicate | 50.23687, 8.87425 |
| high | all | osm/way/428874548 / osm/way/245029802 | 5 m apart; exact or near-exact coordinate duplicate | 48.50661, -2.75945 |
| high | all | osm/way/23657830 / osm/way/115091799 | 4 m apart; exact or near-exact coordinate duplicate | 48.21424, 8.23104 |
| high | all | osm/way/23657830 / osm/way/115091821 | 4 m apart; exact or near-exact coordinate duplicate | 48.21424, 8.23104 |
| high | all | osm/way/28150440 / osm/way/181133575 | 4 m apart; exact or near-exact coordinate duplicate | 47.46646, 7.85807 |
| high | all | osm/way/146606728 / osm/way/262547792 | 4 m apart; exact or near-exact coordinate duplicate | 46.32096, -0.95790 |
| high | all | osm/way/273845610 / osm/way/273845623 | 2 m apart; exact or near-exact coordinate duplicate | 44.82958, -0.55436 |
| high | all | osm/way/273845610 / osm/way/459080632 | 4 m apart; exact or near-exact coordinate duplicate | 44.82958, -0.55436 |
| high | all | osm/way/273845623 / osm/way/459080632 | 2 m apart; exact or near-exact coordinate duplicate | 44.82958, -0.55439 |
| high | all | osm/way/991636814 / osm/way/991636813 | 1 m apart; exact or near-exact coordinate duplicate | 44.82912, -0.55462 |
| high | all | osm/way/991636814 / osm/way/210813348 | 3 m apart; exact or near-exact coordinate duplicate | 44.82912, -0.55462 |
| high | all | osm/way/25866905 / osm/way/254706787 | 4 m apart; exact or near-exact coordinate duplicate | 46.76960, 8.67342 |
| high | all | osm/way/28514586 / osm/way/30986590 | 4 m apart; exact or near-exact coordinate duplicate | 46.68200, 8.77204 |
| high | all | osm/way/148565636 / osm/way/182744327 | 3 m apart; exact or near-exact coordinate duplicate | 49.49188, 5.97669 |
| high | all | osm/way/1227037838 / osm/way/1226342132 | 1 m apart; exact or near-exact coordinate duplicate | 47.60868, 8.23516 |
| high | all | osm/way/30601843 / osm/way/106933973 | 4 m apart; exact or near-exact coordinate duplicate | 47.38845, 8.50581 |
| high | all | osm/way/495469871 / osm/way/70779657 | 1 m apart; exact or near-exact coordinate duplicate | 44.54281, 3.27805 |
| high | all | osm/way/1148662543 / osm/way/1148662542 | 0 m apart; exact or near-exact coordinate duplicate | 47.23999, 8.78590 |
| high | all | osm/way/24593707 / osm/way/91305918 | 4 m apart; exact or near-exact coordinate duplicate | 47.41117, 8.61462 |
| high | all | osm/way/107178158 / osm/way/107178147 | 1 m apart; exact or near-exact coordinate duplicate | 47.38315, 8.52103 |
| high | all | osm/way/8061704 / osm/way/99053818 | 4 m apart; exact or near-exact coordinate duplicate | 47.40370, 9.32217 |
| high | all | osm/way/8061704 / osm/way/880852414 | 5 m apart; exact or near-exact coordinate duplicate | 47.40370, 9.32217 |
| high | all | osm/way/20850146 / osm/way/194703655 | 4 m apart; exact or near-exact coordinate duplicate | 47.43363, 9.13068 |
| high | all | osm/way/99053818 / osm/way/880852414 | 1 m apart; exact or near-exact coordinate duplicate | 47.40367, 9.32219 |
| high | all | osm/way/48793708 / osm/way/1254180437 | 0 m apart; exact or near-exact coordinate duplicate | 47.34550, 9.07799 |
| high | all | osm/way/26823831 / osm/way/93456795 | 4 m apart; exact or near-exact coordinate duplicate | 47.32070, 9.08560 |
| high | all | osm/way/99379610 / osm/way/99480433 | 4 m apart; exact or near-exact coordinate duplicate | 47.46367, 9.40535 |
| high | all | osm/way/163108434 / osm/way/971370499 | 4 m apart; exact or near-exact coordinate duplicate | 49.51202, 0.29199 |
| high | all | osm/way/26307460 / osm/way/242518483 | 3 m apart; exact or near-exact coordinate duplicate | 44.86125, -0.52855 |
| high | all | osm/way/486207694 / osm/way/20896061 | 2 m apart; exact or near-exact coordinate duplicate | 46.76222, 6.64539 |
| high | all | osm/way/313414895 / osm/way/313414911 | 4 m apart; exact or near-exact coordinate duplicate | 44.31646, 9.35269 |
| high | all | osm/way/1320189406 / osm/way/1320189409 | 2 m apart; exact or near-exact coordinate duplicate | 47.47988, 7.60346 |
| high | all | osm/way/17256584 / osm/way/45027063 | 4 m apart; exact or near-exact coordinate duplicate | 50.79497, 0.05221 |
| high | all | osm/way/17256584 / osm/way/1133327467 | 5 m apart; exact or near-exact coordinate duplicate | 50.79497, 0.05221 |
| high | all | osm/way/136233074 / osm/way/1455770876 | 2 m apart; exact or near-exact coordinate duplicate | 50.16072, -5.11907 |
| high | all | osm/way/738972078 / osm/way/67588293 | 5 m apart; exact or near-exact coordinate duplicate | 50.40114, 4.43876 |
| high | all | osm/way/1003278739 / osm/way/1003278738 | 2 m apart; exact or near-exact coordinate duplicate | 46.54271, 6.64624 |
| high | all | osm/way/385116702 / osm/way/385116703 | 0 m apart; exact or near-exact coordinate duplicate | 42.10411, -4.64340 |
| high | all | osm/way/385116702 / osm/way/385116722 | 1 m apart; exact or near-exact coordinate duplicate | 42.10411, -4.64340 |
| high | all | osm/way/385116703 / osm/way/385116722 | 1 m apart; exact or near-exact coordinate duplicate | 42.10411, -4.64340 |
| high | all | osm/way/385153381 / osm/way/385153382 | 1 m apart; exact or near-exact coordinate duplicate | 42.11732, -4.66716 |
| high | all | osm/way/1189132134 / osm/way/24321348 | 1 m apart; exact or near-exact coordinate duplicate | 41.62368, -0.87169 |
| high | all | osm/way/383245973 / osm/way/383323014 | 0 m apart; exact or near-exact coordinate duplicate | 41.72730, -4.68084 |
| high | all | osm/way/383245973 / osm/way/383323009 | 0 m apart; exact or near-exact coordinate duplicate | 41.72730, -4.68084 |
| high | all | osm/way/382526734 / osm/way/378271407 | 0 m apart; exact or near-exact coordinate duplicate | 41.87552, -4.54144 |
| high | all | osm/way/385116700 / osm/way/385116701 | 1 m apart; exact or near-exact coordinate duplicate | 42.11769, -4.64662 |
| high | all | osm/way/102458592 / osm/way/210643438 | 5 m apart; exact or near-exact coordinate duplicate | 50.54795, 7.16632 |
| high | all | osm/way/1125012863 / osm/way/1253409865 | 0 m apart; exact or near-exact coordinate duplicate | 43.21680, -2.02240 |
| high | all | osm/way/93456784 / osm/way/93456788 | 4 m apart; exact or near-exact coordinate duplicate | 47.32141, 9.08701 |
| high | all | osm/way/173669452 / osm/way/715546685 | 0 m apart; exact or near-exact coordinate duplicate | 49.99536, 8.28306 |
| high | all | osm/way/1377390587 / osm/way/1447709438 | 1 m apart; exact or near-exact coordinate duplicate | 43.67598, 5.42202 |
| high | all | osm/way/685295535 / osm/way/1472239740 | 2 m apart; exact or near-exact coordinate duplicate | 43.70413, 5.88674 |
| high | all | osm/way/1323900458 / osm/way/1323900460 | 2 m apart; exact or near-exact coordinate duplicate | 43.59047, 5.51810 |
| high | all | osm/way/762530408 / osm/way/1184422370 | 0 m apart; exact or near-exact coordinate duplicate | 49.20088, 4.13637 |
| high | all | osm/way/762530408 / osm/way/762530407 | 0 m apart; exact or near-exact coordinate duplicate | 49.20088, 4.13637 |
| high | all | osm/way/1086360445 / osm/way/720925204 | 0 m apart; exact or near-exact coordinate duplicate | 46.84509, 9.53684 |
| high | all | osm/way/461691032 / osm/way/200578338 | 0 m apart; exact or near-exact coordinate duplicate | 43.26956, 2.73928 |
| high | all | osm/way/461691032 / osm/way/97813422 | 0 m apart; exact or near-exact coordinate duplicate | 43.26956, 2.73928 |
| high | all | osm/way/1315892584 / osm/way/685014493 | 1 m apart; exact or near-exact coordinate duplicate | 43.56318, 5.46441 |
| high | all | osm/way/1315892585 / osm/way/685014492 | 0 m apart; exact or near-exact coordinate duplicate | 43.56016, 5.45859 |
| high | all | osm/way/617658638 / osm/way/773147584 | 0 m apart; exact or near-exact coordinate duplicate | 48.83541, 1.87629 |

## Same base id, multiple facility types

One OSM object represented as several facility types via #suffix ids.

Total flagged: **0** · Samples below: **0**

_No sample selected._

## Facilities outside France bounds

Coordinates outside the expected France bounding box.

Total flagged: **0** · Samples below: **0**

_No sample selected._

## Border or peripheral bridges

Bridges near borders or outside the core inland navigation area.

Total flagged: **60** · Samples below: **60**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| low | 420000 | osm/way/428874548 | bridge near border or outside core France network | 48.50661, -2.75945 |
| low | 470000 | osm/way/80519778 | bridge near border or outside core France network | 48.21498, -4.08980 |
| low | 514300 | osm/way/140371303 | bridge near border or outside core France network | 47.20257, -1.54576 |
| low | 514300 | osm/way/140371311 | bridge near border or outside core France network | 47.20275, -1.54493 |
| low | 514300 | osm/way/140371312 | bridge near border or outside core France network | 47.20270, -1.54503 |
| low | 514300 | osm/way/140371315 | bridge near border or outside core France network | 47.20232, -1.54658 |
| low | 514300 | osm/way/141601397 | bridge near border or outside core France network | 47.20238, -1.54636 |
| low | 514300 | osm/way/331815442 | bridge near border or outside core France network | 47.20253, -1.54586 |
| low | 930 | osm/way/209174493 | bridge near border or outside core France network | 46.83521, 9.59351 |
| low | 940 | osm/way/69158903 | bridge near border or outside core France network | 46.67933, 9.53055 |
| low | A 8 | osm/way/22566293 | bridge near border or outside core France network | 48.62008, 9.58757 |
| low | A 8 | osm/way/22566295 | bridge near border or outside core France network | 48.62011, 9.58810 |
| low | A 8 | osm/way/744177507 | bridge near border or outside core France network | 48.61874, 9.59066 |
| low | A 87 | osm/way/181480356 | bridge near border or outside core France network | 46.62699, -1.42545 |
| low | A 87 | osm/way/181480363 | bridge near border or outside core France network | 46.62707, -1.42551 |
| low | A-1 Autovía del Norte | osm/way/1195043986 | bridge near border or outside core France network | 42.35219, -3.63673 |
| low | A-1 Autovía del Norte | osm/way/1195043988 | bridge near border or outside core France network | 42.35206, -3.63684 |
| low | A-1235 | osm/way/186902577 | bridge near border or outside core France network | 41.72577, 0.13673 |
| low | A-2622 | osm/way/331096104 | bridge near border or outside core France network | 42.81258, -2.81321 |
| low | A3054 | osm/way/4575732 | bridge near border or outside core France network | 50.70455, -1.50373 |
| low | A39 | osm/way/136233074 | bridge near border or outside core France network | 50.16072, -5.11907 |
| low | Acceso Sur a Burgos | osm/way/26270004 | bridge near border or outside core France network | 42.32513, -3.69906 |
| low | Acceso Sur a Burgos | osm/way/26270006 | bridge near border or outside core France network | 42.32505, -3.69898 |
| low | Acceso Sur a Burgos | osm/way/41872795 | bridge near border or outside core France network | 42.34102, -3.68525 |
| low | Acceso Sur a Burgos | osm/way/974983640 | bridge near border or outside core France network | 42.33993, -3.68487 |
| low | Acceso Sur a Burgos | osm/way/1321797071 | bridge near border or outside core France network | 42.32712, -3.69676 |
| low | Acceso Sur a Burgos | osm/way/1321797073 | bridge near border or outside core France network | 42.32726, -3.69681 |
| low | Acequia de Arriba | osm/way/1223216673 | bridge near border or outside core France network | 41.51724, 0.32077 |
| low | Acequia de Camarera | osm/way/276802819 | bridge near border or outside core France network | 41.90181, -0.77149 |
| low | Acequia de Candevanía | osm/way/1018292399 | bridge near border or outside core France network | 41.92212, -0.78819 |
| low | Acequia de las Arcas Reales | osm/way/1455344257 | bridge near border or outside core France network | 41.60556, -4.74065 |
| low | Acequia de las Cinco Villas | osm/way/357690091 | bridge near border or outside core France network | 42.06610, -1.25985 |
| low | Acequia de las Encaneladas | osm/way/624051938 | bridge near border or outside core France network | 41.98597, -0.41733 |
| low | Acequia de las Encaneladas | osm/way/624051961 | bridge near border or outside core France network | 41.99294, -0.38977 |
| low | Acequia de Malpartir | osm/way/619731580 | bridge near border or outside core France network | 41.95193, -0.38758 |
| low | Acequia de Malpartir | osm/way/619873787 | bridge near border or outside core France network | 41.97503, -0.42434 |
| low | Acequia de Navarra | osm/way/317649391 | bridge near border or outside core France network | 42.34035, -1.49198 |
| low | Acequia de Santa Quitería | osm/way/453813640 | bridge near border or outside core France network | 41.99146, -0.64915 |
| low | Acequia de Santa Quitería | osm/way/453813642 | bridge near border or outside core France network | 41.99482, -0.62644 |
| low | Acequia de Santa Quitería | osm/way/454062119 | bridge near border or outside core France network | 41.96229, -0.71214 |
| low | Acequia de Santa Quitería | osm/way/454062124 | bridge near border or outside core France network | 41.97372, -0.69373 |
| low | Acequia de Santa Quitería | osm/way/454062126 | bridge near border or outside core France network | 41.98099, -0.68012 |
| low | Acequia de Santa Quitería | osm/way/1134486592 | bridge near border or outside core France network | 41.88531, -0.74743 |
| low | Acequia de Santa Quitería | osm/way/1134486600 | bridge near border or outside core France network | 41.88032, -0.74940 |
| low | Acequia de Santa Quitería | osm/way/1189840003 | bridge near border or outside core France network | 41.91899, -0.73420 |
| low | Acequia de Santa Quitería | osm/way/1210265390 | bridge near border or outside core France network | 41.83157, -0.73255 |
| low | Acequia de Santa Quitería | osm/way/1210265400 | bridge near border or outside core France network | 41.82855, -0.72792 |
| low | Acequia de Santa Quitería | osm/way/1354744268 | bridge near border or outside core France network | 41.90198, -0.73560 |
| low | Acequia de Urdán | osm/way/1507478806 | bridge near border or outside core France network | 41.56236, -0.62804 |
| low | Acequia de Valladolid | osm/way/62089339 | bridge near border or outside core France network | 41.60548, -4.74321 |
| low | Acequia del Carretillo | osm/way/960926009 | bridge near border or outside core France network | 41.45674, -1.30809 |
| low | Acequia del Carretillo | osm/way/963798675 | bridge near border or outside core France network | 41.46168, -1.38396 |
| low | Acequia del Saso | osm/way/624192455 | bridge near border or outside core France network | 41.98607, -0.43012 |
| low | Acueducto | osm/way/385116702 | bridge near border or outside core France network | 42.10411, -4.64340 |
| low | Acueducto | osm/way/385116703 | bridge near border or outside core France network | 42.10411, -4.64340 |
| low | Acueducto | osm/way/385153381 | bridge near border or outside core France network | 42.11732, -4.66716 |
| low | Acueducto | osm/way/385153382 | bridge near border or outside core France network | 42.11731, -4.66716 |
| low | Acueducto | osm/way/607342534 | bridge near border or outside core France network | 43.29783, -4.21503 |
| low | Acueducto Barranco de la Muerte | osm/way/1189132134 | bridge near border or outside core France network | 41.62368, -0.87169 |
| low | Acueducto de El Arroyal | osm/way/306451184 | bridge near border or outside core France network | 43.24263, -3.93824 |

# Milestones

## Milestones without waterway

PK markers missing a waterway label.

Total flagged: **9600** · Samples below: **80**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| medium | 80 | osm/node/11773461820 | pk=80; source=osm | 41.63664, -0.92142 |
| medium | 13 | osm/node/27502446 | pk=13; source=osm | 43.53892, 1.49708 |
| medium | 11 | osm/node/27502496 | pk=11; source=osm | 43.54984, 1.48296 |
| medium | 6 | osm/node/27502538 | pk=6; source=osm | 43.59114, 1.45974 |
| medium | 14 | osm/node/29009112 | pk=14; source=osm | 43.53235, 1.50539 |
| medium | 17 | osm/node/29009146 | pk=17; source=osm | 43.51424, 1.51634 |
| medium | 33 | osm/node/35745542 | pk=33; source=osm | 43.42054, 1.63958 |
| medium | 32 | osm/node/35745556 | pk=32; source=osm | 43.42701, 1.63239 |
| medium | 29 | osm/node/35745599 | pk=29; source=osm | 43.44321, 1.60743 |
| medium | 27 | osm/node/35745632 | pk=27; source=osm | 43.45492, 1.59253 |
| medium | 26 | osm/node/35745647 | pk=26; source=osm | 43.45711, 1.58093 |
| medium | 25 | osm/node/35745658 | pk=25; source=osm | 43.46263, 1.57090 |
| medium | 23 | osm/node/35745681 | pk=23; source=osm | 43.47459, 1.55550 |
| medium | 22 | osm/node/35745701 | pk=22; source=osm | 43.48088, 1.54800 |
| medium | 21 | osm/node/35745719 | pk=21; source=osm | 43.48923, 1.54240 |
| medium | 20 | osm/node/35745734 | pk=20; source=osm | 43.49427, 1.53620 |
| medium | 19 | osm/node/35745744 | pk=19; source=osm | 43.50063, 1.52968 |
| medium | 18 | osm/node/35745762 | pk=18; source=osm | 43.50563, 1.52061 |
| medium | 211 | osm/node/81709609 | pk=211; source=osm | 43.32380, 3.24727 |
| medium | 215 | osm/node/81709617 | pk=215; source=osm | 43.31537, 3.29358 |
| medium | 44 | osm/node/228711134 | pk=44; source=osm | 43.37864, 1.73876 |
| medium | 50 | osm/node/231848532 | pk=50; source=osm | 43.35412, 1.80198 |
| medium | 55 | osm/node/231848550 | pk=55; source=osm | 43.33667, 1.84263 |
| medium | 65 | osm/node/231848615 | pk=65; source=osm | 43.31433, 1.95609 |
| medium | 66 | osm/node/231848623 | pk=66; source=osm | 43.31071, 1.96604 |
| medium | 68 | osm/node/231858273 | pk=68; source=osm | 43.29873, 1.98917 |
| medium | 70 | osm/node/231858283 | pk=70; source=osm | 43.29245, 2.00724 |
| medium | 72 | osm/node/231858289 | pk=72; source=osm | 43.28605, 2.03146 |
| medium | 82 | osm/node/231858318 | pk=82; source=osm | 43.25097, 2.13727 |
| medium | 85 | osm/node/231858336 | pk=85; source=osm | 43.23788, 2.17002 |
| medium | 90 | osm/node/231858377 | pk=90; source=osm | 43.23768, 2.21992 |
| medium | 93 | osm/node/231858401 | pk=93; source=osm | 43.23217, 2.24442 |
| medium | 96 | osm/node/231858420 | pk=96; source=osm | 43.24227, 2.26417 |
| medium | 98 | osm/node/231858428 | pk=98; source=osm | 43.24062, 2.28392 |
| medium | 107 | osm/node/231864390 | pk=107; source=osm | 43.22752, 2.36949 |
| medium | 110 | osm/node/231864424 | pk=110; source=osm | 43.24329, 2.38815 |
| medium | 117 | osm/node/231864471 | pk=117; source=osm | 43.21258, 2.44173 |
| medium | 120 | osm/node/231864486 | pk=120; source=osm | 43.19801, 2.46844 |
| medium | 123 | osm/node/231864507 | pk=123; source=osm | 43.19587, 2.50489 |
| medium | 126 | osm/node/231864520 | pk=126; source=osm | 43.20229, 2.53657 |
| medium | 131 | osm/node/231867324 | pk=131; source=osm | 43.21350, 2.59287 |
| medium | 146 | osm/node/231890669 | pk=146; source=osm | 43.26986, 2.72455 |
| medium | 148 | osm/node/231890679 | pk=148; source=osm | 43.26370, 2.74580 |
| medium | 151 | osm/node/231890695 | pk=151; source=osm | 43.24155, 2.76419 |
| medium | 154 | osm/node/231890713 | pk=154; source=osm | 43.24186, 2.79620 |
| medium | 157 | osm/node/231890732 | pk=157; source=osm | 43.24990, 2.82715 |
| medium | 161 | osm/node/231890756 | pk=161; source=osm | 43.24706, 2.86018 |
| medium | 162 | osm/node/231890766 | pk=162; source=osm | 43.24801, 2.87241 |
| medium | 168.5 | osm/node/231890828 | pk=168.5; source=osm | 43.28340, 2.92187 |
| medium | 175 | osm/node/231890875 | pk=175; source=osm | 43.31498, 2.94487 |
| medium | 180 | osm/node/231890916 | pk=180; source=osm | 43.32446, 2.98974 |
| medium | 181 | osm/node/231890921 | pk=181; source=osm | 43.32488, 2.99993 |
| medium | 185 | osm/node/231890965 | pk=185; source=osm | 43.32896, 3.01688 |
| medium | 187 | osm/node/231890991 | pk=187; source=osm | 43.32981, 3.02922 |
| medium | 191 | osm/node/231891015 | pk=191; source=osm | 43.32691, 3.07069 |
| medium | 198 | osm/node/231891094 | pk=198; source=osm | 43.30416, 3.11913 |
| medium | 202 | osm/node/231891132 | pk=202; source=osm | 43.32019, 3.15322 |
| medium | 207 | osm/node/281227024 | pk=207; source=osm | 43.33052, 3.20331 |
| medium | 77 | osm/node/313728841 | pk=77; source=osm | 43.27578, 2.09096 |
| medium | 76 | osm/node/313728844 | pk=76; source=osm | 43.27582, 2.07900 |
| medium | 111 | osm/node/324763737 | pk=111; source=osm | 43.24367, 2.39813 |
| medium | 139 | osm/node/336609866 | pk=139; source=osm | 43.24516, 2.66101 |
| medium | 141 | osm/node/336609953 | pk=141; source=osm | 43.25326, 2.66717 |
| medium | 133 | osm/node/360751603 | pk=133; source=osm | 43.22936, 2.60160 |
| medium | 134 | osm/node/360751626 | pk=134; source=osm | 43.23387, 2.61221 |
| medium | 136 | osm/node/360751648 | pk=136; source=osm | 43.23094, 2.63468 |
| medium | 235 | osm/node/409104477 | pk=235; source=osm | 43.31322, 3.49562 |
| medium | 225 | osm/node/409586565 | pk=225; source=osm | 43.29994, 3.40104 |
| medium | 165 | osm/node/410140701 | pk=165; source=osm | 43.26035, 2.90057 |
| medium | 47 | osm/node/411818100 | pk=47; source=osm | 43.36397, 1.76817 |
| medium | 48 | osm/node/411818109 | pk=48; source=osm | 43.36066, 1.77873 |
| medium | 16 | osm/node/420552737 | pk=16; source=osm | 43.52090, 1.51944 |
| medium | 208 | osm/node/444289808 | pk=208; source=osm | 43.33544, 3.21442 |
| medium | 204 | osm/node/449132375 | pk=204; source=osm | 43.32721, 3.17132 |
| medium | 158 | osm/node/525420992 | pk=158; source=osm | 43.24894, 2.83960 |
| medium | 217 | osm/node/623070954 | pk=217; source=osm | 43.31184, 3.31771 |
| medium | 177 | osm/node/675748677 | pk=177; source=osm | 43.31455, 2.96539 |
| medium | 178 | osm/node/675748683 | pk=178; source=osm | 43.31695, 2.97441 |
| medium | 105 | osm/node/769375772 | pk=105; source=osm | 43.21739, 2.35041 |
| medium | 170 | osm/node/773642749 | pk=170; source=osm | 43.29803, 2.92591 |

## Suspicious PK values

PK values below 0 or above 1000.

Total flagged: **1** · Samples below: **1**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| low | 2779.6 | osm/node/278188712 | pk=2779.61; waterway=none; source=osm | 47.95125, 8.52060 |

## Duplicate PK on same waterway

Multiple markers with the same rounded PK on the same waterway within 250 m.

Total flagged: **100** · Samples below: **100**

| Severity | Name | Id | Detail | Coordinates |
| --- | --- | --- | --- | --- |
| medium | unknown:6 | osm/node/9335650161 / osm/node/9335650205 | 140 m apart; sources=osm/osm | 49.84871, 9.15613 |
| medium | unknown:6 | osm/node/9335650175 / osm/node/9335650184 | 180 m apart; sources=osm/osm | 49.86642, 9.16077 |
| medium | unknown:50 | osm/node/7236814280 / osm/node/7236814281 | 162 m apart; sources=osm/osm | 50.94138, 5.36479 |
| medium | unknown:70 | osm/node/1820340102 / osm/node/1820340106 | 210 m apart; sources=osm/osm | 50.04210, 8.98370 |
| medium | unknown:93 | osm/node/3467948697 / osm/node/3467948718 | 184 m apart; sources=osm/osm | 49.93324, 9.13065 |
| medium | unknown:169 | osm/node/8494726911 / osm/node/8494726912 | 241 m apart; sources=osm/osm | 48.84950, 2.35874 |
| medium | unknown:208 | osm/node/957681847 / osm/node/8422928355 | 122 m apart; sources=osm/osm | 49.30852, 1.15466 |
| medium | unknown:105 | osm/node/1551775290 / osm/node/1551775297 | 204 m apart; sources=osm/osm | 49.83704, 9.14959 |
| medium | unknown:105 | osm/node/1551775297 / osm/node/1551775321 | 191 m apart; sources=osm/osm | 49.83875, 9.15062 |
| medium | unknown:94 | osm/node/240368876 / osm/node/3471321421 | 219 m apart; sources=osm/osm | 49.92967, 9.13722 |
| medium | unknown:41 | osm/node/8486253242 / osm/node/8486253243 | 191 m apart; sources=osm/osm | 48.91047, 2.20496 |
| medium | unknown:0 | osm/node/27426567 / osm/node/659357102 | 237 m apart; sources=osm/osm | 49.99459, 8.29284 |
| medium | unknown:0 | osm/node/27426568 / osm/node/659357102 | 203 m apart; sources=osm/osm | 49.99494, 8.29884 |
| medium | unknown:0 | osm/node/9335650171 / osm/node/9335650189 | 166 m apart; sources=osm/osm | 49.86295, 9.15972 |
| medium | unknown:125 | osm/node/8449583081 / osm/node/8449583086 | 179 m apart; sources=osm/osm | 49.04491, 1.66931 |
| medium | unknown:4 | osm/node/9335650162 / osm/node/9335650203 | 133 m apart; sources=osm/osm | 49.85053, 9.15637 |
| medium | unknown:4 | osm/node/9335650168 / osm/node/9335650193 | 142 m apart; sources=osm/osm | 49.85943, 9.15872 |
| medium | unknown:3 | osm/node/459514688 / osm/node/459514689 | 191 m apart; sources=osm/osm | 49.98738, 9.06321 |
| medium | unknown:3 | osm/node/1732945273 / osm/node/2599807165 | 127 m apart; sources=osm/osm | 49.98590, 9.11682 |
| medium | unknown:15 | osm/node/2453777350 / osm/node/6775526352 | 184 m apart; sources=osm/osm | 50.86568, 5.69879 |
| medium | unknown:12 | osm/node/59799005 / osm/node/6775526345 | 202 m apart; sources=osm/osm | 50.96310, 5.75135 |
| medium | unknown:1 | osm/node/34577574 / osm/node/34577575 | 200 m apart; sources=osm/osm | 50.88460, 5.65410 |
| medium | unknown:1 | osm/node/282035884 / osm/node/3568458733 | 197 m apart; sources=osm/osm | 50.06904, 8.99908 |
| medium | unknown:1 | osm/node/3568458732 / osm/node/3568458733 | 185 m apart; sources=osm/osm | 50.06850, 9.00433 |
| medium | unknown:2 | osm/node/27141491 / osm/node/685109204 | 187 m apart; sources=osm/osm | 49.96159, 9.13249 |
| medium | unknown:2 | osm/node/241941161 / osm/node/988779481 | 175 m apart; sources=osm/osm | 49.99451, 9.06142 |
| medium | unknown:2 | osm/node/577244408 / osm/node/988779481 | 215 m apart; sources=osm/osm | 49.99783, 9.06052 |
| medium | unknown:2 | osm/node/577244408 / osm/node/988799840 | 136 m apart; sources=osm/osm | 49.99783, 9.06052 |
| medium | unknown:2 | osm/node/988779481 / osm/node/988799840 | 219 m apart; sources=osm/osm | 49.99590, 9.06027 |
| medium | unknown:2 | osm/node/988799840 / osm/node/988799891 | 206 m apart; sources=osm/osm | 49.99757, 9.05865 |
| medium | unknown:2 | osm/node/1379100801 / osm/node/1395424644 | 176 m apart; sources=osm/osm | 49.98338, 9.11399 |
| medium | unknown:2 | osm/node/9335650163 / osm/node/9335650201 | 127 m apart; sources=osm/osm | 49.85233, 9.15658 |
| medium | unknown:2 | osm/node/9335650170 / osm/node/9335650190 | 151 m apart; sources=osm/osm | 49.86119, 9.15918 |
| medium | unknown:5 | osm/node/1637632340 / osm/node/1955015115 | 129 m apart; sources=osm/osm | 49.28591, 8.48020 |
| medium | unknown:5 | osm/node/1945693392 / osm/node/1945693450 | 242 m apart; sources=osm/osm | 49.27658, 8.45701 |
| medium | unknown:5 | osm/node/1972243856 / osm/node/1972243860 | 236 m apart; sources=osm/osm | 49.26882, 8.44945 |
| medium | unknown:5 | osm/node/2135939264 / osm/node/2135939265 | 250 m apart; sources=osm/osm | 49.29960, 8.48637 |
| medium | unknown:8 | osm/node/267613937 / osm/node/267613943 | 195 m apart; sources=osm/osm | 49.99364, 9.18207 |
| medium | unknown:8 | osm/node/267613943 / osm/node/401567215 | 212 m apart; sources=osm/osm | 49.99423, 9.18465 |
| medium | unknown:8 | osm/node/1690260557 / osm/node/3706628964 | 153 m apart; sources=osm/osm | 50.80396, 5.69158 |
| medium | unknown:8 | osm/node/9335650154 / osm/node/9335650207 | 129 m apart; sources=osm/osm | 49.84697, 9.15532 |
| medium | unknown:8 | osm/node/9335650164 / osm/node/9335650197 | 137 m apart; sources=osm/osm | 49.85586, 9.15768 |
| medium | unknown:8 | osm/node/9335650172 / osm/node/9335650186 | 178 m apart; sources=osm/osm | 49.86476, 9.16028 |
| medium | unknown:10 | osm/node/332979542 / osm/node/385341412 | 198 m apart; sources=osm/osm | 50.00246, 9.21165 |
| medium | unknown:10 | osm/node/385341411 / osm/node/385341412 | 195 m apart; sources=osm/osm | 50.00121, 9.20651 |
| medium | unknown:9 | osm/node/267613955 / osm/node/1067796766 | 191 m apart; sources=osm/osm | 49.99597, 9.18974 |
| medium | unknown:9 | osm/node/1067796766 / osm/node/3450294330 | 189 m apart; sources=osm/osm | 49.99706, 9.19181 |
| medium | unknown:9 | osm/node/3789664082 / osm/node/3789664090 | 240 m apart; sources=osm/osm | 49.27213, 8.45237 |
| medium | unknown:46 | osm/node/249754001 / osm/node/8485772677 | 231 m apart; sources=osm/osm | 48.88103, 2.15954 |
| medium | unknown:53 | osm/node/7236814309 / osm/node/7240938362 | 236 m apart; sources=osm/osm | 50.94862, 5.32655 |
| medium | unknown:78 | osm/node/457122038 / osm/node/457122040 | 197 m apart; sources=osm/osm | 50.00566, 9.04925 |
| medium | unknown:83 | osm/node/3365492034 / osm/node/3365492036 | 205 m apart; sources=osm/osm | 49.97335, 9.09181 |
| medium | unknown:86 | osm/node/27141497 / osm/node/648960542 | 198 m apart; sources=osm/osm | 49.97765, 9.12674 |
| medium | unknown:86 | osm/node/27141497 / osm/node/1946065280 | 178 m apart; sources=osm/osm | 49.97765, 9.12674 |
| medium | unknown:182 | osm/node/2666839330 / osm/node/9600977791 | 136 m apart; sources=osm/osm | 49.81688, 6.70679 |
| medium | point kilometrique:3 | vnf-ecdis/fr-milestones/vnf-ecdis/4V5RHO00/902 / vnf-ecdis/fr-milestones/vnf-ecdis/4V5RHO00/1228 | 121 m apart; sources=vnf/vnf | 45.75556, 4.83585 |
| medium | point kilometrique:0 | vnf-ecdis/fr-milestones/vnf-ecdis/4V5RHO00/911 / vnf-ecdis/fr-milestones/vnf-ecdis/4V5SAO15/2805 | 191 m apart; sources=vnf/vnf | 45.73230, 4.81869 |
| medium | point kilometrique:0 | vnf-ecdis/fr-milestones/vnf-ecdis/4V7SEI16/12202 / vnf-ecdis/fr-milestones/vnf-ecdis/4V7SEI16/12326 | 182 m apart; sources=vnf/vnf | 48.85111, 2.35585 |
| medium | unknown:304 | osm/node/357150815 / osm/node/1128635242 | 198 m apart; sources=osm/osm | 47.53094, 5.70817 |
| medium | unknown:272 | osm/node/11818140557 / osm/node/11818140559 | 199 m apart; sources=osm/osm | 48.40053, 7.73672 |
| medium | unknown:274 | osm/node/11818140533 / osm/node/11818140535 | 200 m apart; sources=osm/osm | 48.41747, 7.74552 |
| medium | unknown:274 | osm/node/11818140535 / osm/node/11818140537 | 197 m apart; sources=osm/osm | 48.41580, 7.74452 |
| medium | unknown:274 | osm/node/11818140535 / osm/node/11818140539 | 247 m apart; sources=osm/osm | 48.41580, 7.74452 |
| medium | unknown:274 | osm/node/11818140537 / osm/node/11818140539 | 136 m apart; sources=osm/osm | 48.41415, 7.74354 |
| medium | unknown:274 | osm/node/11818140537 / osm/node/11818140541 | 203 m apart; sources=osm/osm | 48.41415, 7.74354 |
| medium | unknown:274 | osm/node/11818140539 / osm/node/11818140541 | 237 m apart; sources=osm/osm | 48.41453, 7.74178 |
| medium | unknown:274 | osm/node/11818140541 / osm/node/11818140543 | 199 m apart; sources=osm/osm | 48.41245, 7.74252 |
| medium | unknown:273 | osm/node/11818140544 / osm/node/11818140547 | 199 m apart; sources=osm/osm | 48.40911, 7.74053 |
| medium | unknown:273 | osm/node/11818140547 / osm/node/11818140549 | 195 m apart; sources=osm/osm | 48.40744, 7.73955 |
| medium | unknown:273 | osm/node/11818140547 / osm/node/11818140550 | 244 m apart; sources=osm/osm | 48.40744, 7.73955 |
| medium | unknown:273 | osm/node/11818140549 / osm/node/11818140550 | 138 m apart; sources=osm/osm | 48.40579, 7.73865 |
| medium | unknown:273 | osm/node/11818140549 / osm/node/11818140553 | 203 m apart; sources=osm/osm | 48.40579, 7.73865 |
| medium | unknown:273 | osm/node/11818140550 / osm/node/11818140553 | 244 m apart; sources=osm/osm | 48.40615, 7.73687 |
| medium | unknown:273 | osm/node/11818140553 / osm/node/11818140555 | 200 m apart; sources=osm/osm | 48.40405, 7.73781 |
| medium | unknown:276 | osm/node/11818140565 / osm/node/11818140567 | 200 m apart; sources=osm/osm | 48.42750, 7.75148 |
| medium | unknown:276 | osm/node/11818140567 / osm/node/11818157770 | 202 m apart; sources=osm/osm | 48.42917, 7.75248 |
| medium | unknown:276 | osm/node/11818140567 / osm/node/11818157771 | 238 m apart; sources=osm/osm | 48.42917, 7.75248 |
| medium | unknown:276 | osm/node/11818157770 / osm/node/11818157771 | 145 m apart; sources=osm/osm | 48.43086, 7.75350 |
| medium | unknown:275 | osm/node/11818140527 / osm/node/11818140528 | 134 m apart; sources=osm/osm | 48.42255, 7.74854 |
| medium | unknown:275 | osm/node/11818140527 / osm/node/11818140530 | 207 m apart; sources=osm/osm | 48.42255, 7.74854 |
| medium | unknown:275 | osm/node/11818140527 / osm/node/11818140561 | 192 m apart; sources=osm/osm | 48.42255, 7.74854 |
| medium | unknown:275 | osm/node/11818140528 / osm/node/11818140530 | 244 m apart; sources=osm/osm | 48.42297, 7.74683 |
| medium | unknown:275 | osm/node/11818140528 / osm/node/11818140561 | 237 m apart; sources=osm/osm | 48.42297, 7.74683 |
| medium | unknown:275 | osm/node/11818140530 / osm/node/11818140532 | 197 m apart; sources=osm/osm | 48.42082, 7.74751 |
| medium | unknown:275 | osm/node/11818140561 / osm/node/11818140563 | 200 m apart; sources=osm/osm | 48.42416, 7.74950 |
| medium | unknown:323 | osm/node/32324636 / osm/node/426924317 | 154 m apart; sources=osm/osm | 48.76746, 8.02222 |
| medium | unknown:320 | osm/node/413707459 / osm/node/1769465722 | 147 m apart; sources=osm/osm | 48.75919, 7.98937 |
| medium | unknown:318 | osm/node/1128654399 / osm/node/2145763639 | 132 m apart; sources=osm/osm | 47.58096, 5.77408 |
| medium | unknown:316 | osm/node/410737612 / osm/node/1769465716 | 146 m apart; sources=osm/osm | 48.73336, 7.96956 |
| medium | unknown:324 | osm/node/426924378 / osm/node/1769465723 | 145 m apart; sources=osm/osm | 48.77611, 8.02685 |
| medium | unknown:322 | osm/node/17403607 / osm/node/32324633 | 174 m apart; sources=osm/osm | 48.76022, 8.01668 |
| medium | unknown:319 | osm/node/15116728 / osm/node/1769465721 | 147 m apart; sources=osm/osm | 48.75854, 7.97658 |
| medium | unknown:315 | osm/node/15116759 / osm/node/1769465715 | 133 m apart; sources=osm/osm | 48.72451, 7.96799 |
| medium | unknown:325 | osm/node/426924460 / osm/node/1769465724 | 146 m apart; sources=osm/osm | 48.78474, 8.02952 |
| medium | unknown:330 | osm/node/20600566 / osm/node/1769490543 | 154 m apart; sources=osm/osm | 48.80060, 8.08796 |
| medium | unknown:329 | osm/node/631801480 / osm/node/1769465726 | 188 m apart; sources=osm/osm | 48.79404, 8.07840 |
| medium | unknown:328 | osm/node/17402711 / osm/node/32324652 | 149 m apart; sources=osm/osm | 48.78887, 8.06726 |
| medium | unknown:331 | osm/node/746443374 / osm/node/1769490550 | 153 m apart; sources=osm/osm | 48.80776, 8.09624 |
| medium | unknown:327 | osm/node/17402704 / osm/node/1769465725 | 149 m apart; sources=osm/osm | 48.78817, 8.05387 |
| medium | unknown:392 | osm/node/362821804 / osm/node/1945693359 | 240 m apart; sources=osm/osm | 49.27288, 8.45303 |

## Computed milestones near official ones

Estimated PK points that still exist close to an official marker.

Total flagged: **30033** · Samples below: **0**

_No sample selected._

## Methodology

- Generic names use the same fallback vocabulary as the build scripts (`Lock`, `Bridge`, `Facility`, etc.).
- Nearby duplicate detection uses haversine distance with thresholds aligned to existing dedup scripts (80–250 m depending on dataset).
- Cross-source duplicate detection compares comma-separated `source` fields on records within 120 m.
- Samples are capped per section to keep the report readable; totals are still reported above.
- This audit is heuristic. A suspicious row is not automatically wrong, but it deserves manual review or stronger merge rules.
