# Audio Player App

A React Native audio player app built with Expo. It features audio playback, transcript highlighting, and basic controls. This README provides all the necessary steps to set up, run, and test the app.

## Features
- Play, pause, rewind, and forward audio
- Transcript highlighting synced with audio
- Simple and clean UI
- Cross-platform: Android, iOS, and Web

## Prerequisites
- [Node.js](https://nodejs.org/) (v18 or newer recommended)
- [Yarn](https://yarnpkg.com/) or [npm](https://www.npmjs.com/)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- Android/iOS device or emulator, or a web browser

## Getting Started

### 1. Clone the Repository
```sh
git clone <repo-url>
cd audio-player
```

### 2. Install Dependencies
Using npm:
```sh
npm install
```
Or using yarn:
```sh
yarn install
```

### 3. Start the Expo Development Server
```sh
npm start
```
Or:
```sh
yarn start
```

This will open the Expo DevTools in your browser.

### 4. Run the App
- **Android:** Press `a` in the terminal or click "Run on Android device/emulator" in Expo DevTools.
- **iOS:** Press `i` in the terminal or click "Run on iOS simulator" in Expo DevTools.
- **Web:** Press `w` in the terminal or click "Run in web browser" in Expo DevTools.

> **Note:** For iOS, you need a Mac with Xcode installed.

## Running Tests

This project uses [Jest](https://jestjs.io/) and [@testing-library/react-native](https://testing-library.com/docs/react-native-testing-library/intro/) for testing.

To run all test cases:
```sh
npm test
```
Or:
```sh
yarn test
```

## Project Structure
```
├── App.tsx                # Main app component
├── index.ts               # Entry point
├── transcript.json        # Transcript data
├── assets/                # Images, icons, audio files
│   ├── audio/             # Audio files
│   └── icons/             # Control icons
├── constants/             # Color and icon constants
├── utils/                 # Utility functions
├── __tests__/             # Test files
```

## Customization
- Replace `assets/audio/sample.mp3` with your own audio file.
- Update `transcript.json` to match your audio's transcript.
- Modify UI styles in `App.tsx` and `constants/colors.ts` as needed.

## Troubleshooting
- If you encounter issues with dependencies, try deleting `node_modules` and reinstalling:
  ```sh
  rm -rf node_modules && npm install
  # or
  rm -rf node_modules && yarn install
  ```
- For Expo issues, try clearing the cache:
  ```sh
  npx expo start -c
  ```

## Useful Links
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [Jest Documentation](https://jestjs.io/)

## License
MIT
