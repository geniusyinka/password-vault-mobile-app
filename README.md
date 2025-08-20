## Secure Manager (Mobile)

A lightweight React Native app (Expo) for managing credentials securely. It uses on-device encryption and integrates with Nillion for secure storage and Supabase for authentication.

### Features
- Secure credential vault (create, view, update)
- Local encryption and optional biometric unlock
- Expo Router navigation
- Integrations: Nillion, Supabase

### Tech Stack
- React Native + Expo
- TypeScript
- Expo Router, Reanimated, Gesture Handler
- Supabase SDK, Nillion SDK

### Getting Started
1. Install dependencies: `npm install` or `yarn`
2. Start the app: `npm run start`
3. Press `i` (iOS), `a` (Android), or `w` (Web) in the Expo CLI

### Configuration
- Update service endpoints as needed in `services/apiConfig.ts` and `services/nillionConfig.ts`.
- Keep environment variables and keys out of version control (already ignored by `.gitignore`).

### Scripts
- `npm run start` – start the Expo dev server
- `npm run ios` – run on iOS simulator
- `npm run android` – run on Android emulator
- `npm run web` – run the web build

### Notes
- This repo excludes backend server files; it focuses on the mobile client.


