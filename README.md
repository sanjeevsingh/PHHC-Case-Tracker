# PHHC Case Tracker (React Native / Expo)

A cross-platform mobile app for checking and tracking case status from the **High Court of Punjab and Haryana, Chandigarh** ([new.phhc.gov.in/case-status/case-no](https://new.phhc.gov.in/case-status/case-no)).

## Features

- **Case Status Search**: Matches all 11 search modes from the official portal (`Case No`, `FIR No`, `Advocate Name`, `Party Name`, `Complaint No`, `Impugned Order`, `Filing Search`, `Caveat Search`, `LAC/LR`, `District`, `Referred Case`), with a searchable Case Type picker (`CWP`, `CRM-M`, `RSA`, `FAO`, `LPA`, etc. plus custom code support) and 100-year dropdown (`2026`–`1927`).
- **Official Portal Tab**:
  - **Android & iOS**: Opens `https://new.phhc.gov.in/case-status/case-no` inside a native WebView with Back, Forward, Reload, and Open Externally controls, plus an active-case quick-copy bar.
  - **Web**: Provides a guided launcher with copyable case fields (since government sites block embedded browser frames).
- **My Cases**: Save and manage cases locally using `AsyncStorage` (status tags: `Pending`, `Listed`, `Stayed`, `Reserved`, `Disposed`, hearing dates, court room, parties, advocate, notes, search/filter, share summary).
- **Hearing Diary**: Automatically groups saved cases by hearing date (`Today`, `Next 7 Days`, `Upcoming Later`, `Past Dates`) alongside a recent lookup history log.

> **Important Note**: The official Punjab & Haryana High Court portal uses automated-access verification. This app does **not** scrape or bypass any portal checks—every live lookup runs directly on `new.phhc.gov.in`.

## Running the App

```bash
cd phhc-case-tracker
npm install
npm start
```

- **Phone (Android / iOS)**: Install **Expo Go**, run `npm start`, and scan the QR code.
- **Web Preview**: Run `npm run web`.
- **Android APK / iOS Build**: Install EAS CLI (`npm install -g eas-cli`), run `eas login`, and run `eas build --platform android` or `eas build --platform ios`.

## Type Check & Export

```bash
npx tsc --noEmit
npx expo export --platform web
```
