# LocalVectorDB

Expo React Native (JavaScript) bootstrap for an offline-first local semantic search app.

## What is included

- Initial sync/download flow with fallback bundled assets
- Local path conventions under `FileSystem.documentDirectory/offline-assets`
- Zustand app state for sync status and result list
- DB and vector query placeholders for `@op-engineering/op-sqlite` + `sqlite-vec`
- ONNX embedding session placeholder for `onnxruntime-react-native`
- Sync and Search screens with FlashList results

## Replace placeholders

Update `app.json` under `expo.extra.sync` with real URLs and checksums.
Replace placeholder files:

- `assets/db/survival_data.sqlite`
- `assets/models/all-MiniLM-L6-v2.onnx`

## Commands

- `npm run start`
- `npm run android`
- `npm run ios`
