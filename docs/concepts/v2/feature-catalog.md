# DVREN feature catalog: notes

Companion to [`feature-catalog.json`](./feature-catalog.json). Read from the app repository
(`DVR-Extraction-Notes-ReactNative`) at commit `d328dacc0d58fab62786dd97f9aab706a31bbe52`, which is
the tip of its `main` on 2026-12-23. The app repository was read only: nothing was run, so every
entry rests on source, not on a running build.

**23 features in 5 groups.** All 11 site slugs are kept. 12 entries are new.

How to read the JSON:

- `status: "shipped"` means the capability is on `main` and reachable in a production build
  through a route, screen or settings pane. It does not mean released on the App Store (the app
  is version 1.0.0). `"partial"` means it works but with a gap named below.
- `siteStatus` compares against `lib/content/features.ts` and `components/showcase/chapters.ts`.
  `changed` means at least one thing the site says is no longer true, or the app does materially
  more. All 11 existing features came out `changed`; none is safe to carry over word for word.
- `screens` are in demo order. A path such as `/(form)/time-offset` is an Expo Router route.
  `>` is a sheet, modal or control opened from it. Brackets name a state of the same screen.
  `Settings > X` is a pane of the Settings sheet, opened from the header on Home or Cases.
- `evidence` paths are relative to the app repository root. All were checked to exist.
- Copy is placeholder in the voice of `chapters.ts`. Every claim was checked against code.

## Every feature

| # | Group | Slug | Status | Site | Why |
|---|---|---|---|---|---|
| 1 | The request | `dashboard` | shipped | new | The Home tab is now a workload dashboard with Retention (the default), Queue and Locations views. The site still describes a "timeline of cases". |
| 2 | The request | `cases-locations` | shipped | changed | Statuses are In Queue, Working, Complete. The long-press sheet adds copy to a new address, exports, Mark Complete and Reopen. The dashboard moved to its own entry. |
| 3 | The request | `import` | shipped | changed | There is no share-sheet intake. You pick a PDF or JSON file, or paste text. The case number comes from the chosen case, not the document. |
| 4 | The request | `map` | shipped | changed | Its own tab with a case picker, incident and camera markers, status toggles, seven basemaps and place search. Call and email from a pin still holds. |
| 5 | On scene | `notes` | shipped | changed | Site copy is scaffolding. The wizard is ten steps with a menu that marks each step's completion, and an in-office recovery option. |
| 6 | On scene | `location` | shipped | changed | Adds typed or pasted coordinates and a wipe. GPS keeps the most accurate of up to ten readings and filters nothing. |
| 7 | On scene | `time-calibration` | shipped | changed | Same core. The reader now flags doubtful readings and offers the other readings. A DST adjustment was added and is labelled Beta in the app. |
| 8 | On scene | `dvr-retention` | shipped | new | DVR Information derives approximate retention and a countdown per requested range from the first recorded date. |
| 9 | On scene | `dvr-details` | shipped | new | The DVR Information and Cameras steps were never a site feature. |
| 10 | On scene | `evidence-capture` | shipped | changed | The library is now its own entry. Audio keeps recording when the phone locks. The recorder shows a spectrum and level meter, not a waveform. |
| 11 | On scene | `media-library` | shipped | new | Split from `evidence-capture`. Redesigned library: gallery by day, search, swipe viewer, multi-select. |
| 12 | On scene | `autosave` | shipped | new | Saves on a typing pause, a step change, leaving the location and backgrounding. A failed save shows a tap-to-retry line. Unsaved captures are kept. |
| 13 | Report and export | `case-notes` | shipped | new | Split from `notes`. The Notes step writes the point-form notes in sections, each editable, with Reset, Restore and Copy all. |
| 14 | Report and export | `reports` | shipped | changed | The PDF is called Extraction Notes in the app. It has no media inventory. Sharing it needs the completion time and Completed By. |
| 15 | Report and export | `media-document` | partial | new | Split from `evidence-capture`. iPhone only, and not yet part of the ZIP exports. |
| 16 | Report and export | `secure-export` | shipped | changed | Lives on the Export tab. Only completed locations can be exported. Encryption is a setting that is off by default. |
| 17 | Report and export | `case-map-export` | shipped | new | One interactive HTML Case Map, shared alone or inside a case ZIP, plus GeoJSON per location. |
| 18 | Team and cloud | `agency-cloud` | shipped | new | A setup wizard builds an agency-owned Supabase project from the phone. |
| 19 | Team and cloud | `team-devices` | shipped | new | QR enrollment of further phones and named officer accounts managed from the admin phone. |
| 20 | Team and cloud | `cloud-sync` | shipped | new | One-way background sync of cases, locations and media to the agency cloud, deletes included. |
| 21 | Setup and security | `settings` | shipped | changed | New panes: User Profile, Map, Documentation, Cloud Sync. Form fields moved to their own entry. |
| 22 | Setup and security | `form-fields` | shipped | new | Split from `settings`. Profiles (Forensic, Custom, Canvas) plus per-step and per-field toggles. |
| 23 | Setup and security | `on-device` | shipped | changed | Database encryption holds. App lock and export protection are opt-in. An optional agency cloud now exists. |

Order: groups follow the job. Inside the first group the features follow the tab bar (Dashboard,
Cases, then Import from a case card, then Map), so `map` moved up from its old place after
`reports`. Inside On scene they follow the wizard's step order, then the Media tools in the menu.

## New since the site's 11

Genuinely new capabilities:

- `dashboard`: open workload with queue ages and an approximate retention countdown.
- `dvr-retention`: retention and per-range overwrite status on the DVR Information step.
- `dvr-details`: the DVR and camera record (brand, serial, login, channels, per-camera specs).
- `autosave`: the save model, including kept unsaved captures.
- `case-map-export`: the single-file Case Map and GeoJSON.
- `agency-cloud`, `team-devices`, `cloud-sync`: the whole agency cloud.

Splits of an existing site feature (the old slug stays on the main one):

- `notes` keeps the wizard. `case-notes` is the auto-written notes step.
- `evidence-capture` keeps capture. `media-library` and `media-document` are new entries.
- `settings` keeps the app settings and profile. `form-fields` is the wizard customization.

Smaller additions folded into existing entries, not listed on their own:

- Recovery in the office (DVR Received, Recovery Start and End) in `notes`.
- Pasted or typed coordinates and Wipe, for the site, the incident and each camera, in `location`.
- A case-level incident location, shown on the map, in `map`.
- Paste Text import and multi-file import in `import`.
- DST adjustment and the "use last sync" fallback in `time-calibration`.
- Subset ZIP (some completed locations of a case) in `secure-export`.
- User profile, light and dark, Place lookups and the Documentation pane in `settings`.
- Call and email rows for the Officer in Charge and the Video Coordinator in the dashboard's Case
  Details panel.

## Left out: planned, flagged off or half-built

| Capability | State in the repository |
|---|---|
| Sharing a request into the app from Mail or Files | Not built. No share extension, document type or intent filter in `app.config.js`. Only the in-app picker, the clipboard and pasted text. |
| Media document inside ZIP exports | Half-built. `buildLocationMediaDocument` exists and is tested but no export calls it. The `media-document-export` lane (unit 2) is in progress. |
| Media document on Android | Not built. The embedding module has no Android side, so Create PDF is not offered there. |
| Importing scanned (image-only) PDFs | Flagged off. The OCR fallback in `pdf-extraction-service.ts` is disabled; such a PDF fails with `PDF_OCR_UNAVAILABLE`. |
| AI import on Android or before iOS 26 | Not built. One provider only (Apple's on-device model). A cross-platform model is a later phase. |
| Request Received date filled by import | Not built. The PDF prompt does not ask for it and the JSON format has no such field. |
| Pull sync, restore from cloud, shared editing | Planned only (`src/features/README.md`, Future Enhancements). Sync is push-only by design. |
| Import a case from a ZIP | Not built. The placeholder was removed. |
| Investigator and analyst role modes | Exploration documents only (`docs/investigator-mode-exploration.md`). The Canvas form profile is the shipped part. |
| Redacting DVR credentials from the shared PDF | TODO (`docs/TODO/credentials-pdf-redaction.md`). Today the login prints in the report when entered. |
| Camera 4:3 or 16:9 choice with a framing UI | Named as the next feature in `docs/dev-t/handoff-2026-12-16.md`. Not started. |
| Photo zoom at full resolution, video pinch-zoom | Offered to the owner, not approved. |
| Search and sort on the Cases tab | Offered, not approved (issue 526). Only the dashboard searches cases. |
| Export of the time sync log as CSV or JSON | Mentioned in READMEs. No code path was found that a user can reach. |
| Agency logo on reports | The profile type has `agencyLogoUri` but there is no UI for it. |
| Cameras section in the auto-written notes | Deliberately switched off. The camera table in the PDF is the camera record. |
| Developer settings pane | Development builds only (`devOnly` in the settings catalog). |
| Five-minute interval save | Present, marked "retired after beta" in `app/README.md`. Not cited in the copy. |
| Standalone time offset apps (iOS, Android) | Proposals only (`docs/plans/time-offset-*-app`). |
| Desktop Canvas Hub board | A separate repository. The sync docs mention it. Not verified here and not in the catalog. |
| Agency-wide location repository | A stated direction in the credentials TODO. Nothing built. |

## Claims the owner should double check

About the current site copy (these are false or unproven against the code today):

1. **"Share the request from Mail or Files", "share sheet".** The app has no share-sheet intake.
   The catalog says "pick the request PDF from your files or paste the text".
2. **"DVREN reads the case number."** It does not. The case number and unit are injected from the
   case the officer chose. The import shows requester, location, DVR details and scopes.
3. **"Password-protected archive" stated as a given.** ZIP and single-file encryption both default
   to off (`DEFAULT_ENCRYPTION_SETTINGS`). AES-256 is the default strength once turned on.
4. **"Behind a biometric lock."** App lock and export protection default to off. Passcode fallback
   defaults to on. The catalog says "turn on app lock".
5. **"Three things touch the network."** Now also: the HTTP time fallback (ipgeolocation.io),
   Mapbox basemap tiles and place lookups on the Map tab (Place lookups is on by default), and,
   when an agency sets it up, Supabase for cloud setup and sync. `docs/PRIVACY-POLICY.md` in the
   app repository (April 2026) does not mention cloud sync yet.
6. **"Vision OCR" and "Confidence scored" chips.** The reader is ML Kit Text Recognition, and the
   code says OCR confidence plays no part in what the officer sees.
7. **"Accuracy-filtered: a bad fix gets thrown out."** GPS takes up to ten samples and keeps the
   single most accurate one. There is no filtering or averaging, on purpose.
8. **"Live waveform."** The recorder draws a spectrum visualizer and a level meter.
9. **"The media inventory" in the report.** The Extraction Notes PDF has no list of captured
   photos, videos or recordings. Its "Export Media" row is the delivery medium.
10. **"Export a location, or the entire case" with no condition.** Only completed locations can be
    exported, on the Export tab and from Export Location Zip.
11. **"Native resolution, no compression."** True for photos. Video quality is a setting (720p,
    1080p, 4K) and audio is AAC.

About the new catalog copy (true in code, but worth a decision or a device check):

12. **Import limits.** PDF and pasted-text import need iOS 26 or later with Apple Intelligence.
    JSON import handles one agency's export format. The normalizers are named for that format, so
    check how broadly the site should promise "any request".
13. **Naming Supabase.** The app names it on screen ("Connect your Supabase account") and the
    catalog does too. Setup needs the agency's own Supabase account and an access token. Default
    region is `ca-central-1`. A free plan caps each file at 50 MB.
14. **Whether to market the cloud now.** It is on `main` and not flagged off, but
    `docs/dev-t/handoff-2026-12-16.md` lists an open P1 on sync (issue 402). Sync is one way: the
    copy must not suggest backup, restore or teamwork on a shared case.
15. **"Retired in the cloud."** Deletes are soft deletes on the cloud side. The files are marked
    deleted, which may not be what a reader hears in "deleted".
16. **Retention.** Every figure is an approximation from one reading of the DVR. The dashboard
    counts down In Queue locations only, and only those with a first recorded date. A fresh
    request usually has none, so the Retention view can be mostly empty in a real demo.
17. **Time offset when no server answers.** The officer may use the last sync or device time. So
    "checked against a time server" is true of the normal path, not of every record. The DST
    adjustment shows a Beta notice.
18. **Media document.** iPhone only. "Click a tile to open the original" depends on the reader's
    PDF software supporting embedded files. That was not tested here.
19. **Case Map file.** The case data is inside the file, but the basemap and place search load
    from Mapbox. Each recipient's map loads and searches bill to the app's Mapbox token.
    "Opens in a browser" is true. "Works offline" would not be.
20. **Android.** The config has an Android package, but the handoff says the Android bring-up
    branch is unmerged. AI import and the media document are iPhone only. The copy says Face ID.
21. **DVR login in the report.** `dvr-details` invites recording the DVR username and password.
    They print in the Extraction Notes PDF today (redaction is a TODO).
22. **Autosave numbers.** "Two seconds" is `SAVE_IDLE_MS`. A Save Progress action also exists on
    the Completion step, so the copy does not say there is no save button.
23. **Form profiles.** The middle profile shows as "Custom" and starts identical to Forensic.
    Canvas hides the requester contact fields, most DVR specs and the Cameras step.
24. **Camera markers on the map start hidden.** The officer turns them on under Map features. The
    `map` copy therefore leads with the incident and the recovery locations.
25. **Screen names for capture.** Titles and labels in `screens` come from source. They were not
    confirmed on a device. The capture session should treat them as a shot list to verify.
