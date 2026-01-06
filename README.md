This is a [**React Native**](https://reactnative.dev) playground app for experimenting with the **Buoy devtools** stack and storage tools.

It demonstrates:

- **Buoy Floating DevTools** from `@buoy-gg/core`
- **Network + React Query tools** using `@buoy-gg/network` and `@buoy-gg/react-query`
- **Storage tools** from `@buoy-gg/storage` with:
  - AsyncStorage (`@react-native-async-storage/async-storage`)
  - MMKV (`react-native-mmkv`) registered with the Buoy storage devtools
- **REST API demo** using [`restful-api.dev`](https://restful-api.dev) for GET and POST examples

---

## Getting started

> **Prerequisite**: Complete the official [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide first.

### Install dependencies

From the project root:

```sh
# Using yarn (recommended)
yarn

# OR using npm
npm install
```

If you add or change native dependencies, also install CocoaPods for iOS:

```sh
cd ios
bundle install        # first time only
bundle exec pod install
cd ..
```

### Start Metro

```sh
# Yarn
yarn start

# OR npm
npm start
```

### Run the app

- **Android**

  ```sh
  yarn android
  # or: npm run android
  ```

- **iOS**

  ```sh
  yarn ios
  # or: npm run ios
  ```

When everything is set up correctly, you should see the **“Buoy DevTools Demo”** screen.

---

## What this demo app does

### Buoy Floating DevTools

The main screen renders `FloatingDevTools` (from `@buoy-gg/core`) with:

- **Environment badge** (set to `"dev"`)
- **Quick tools** in the floating row:
  - `environment`
  - `query-wifi-toggle`
  - `storage`
  - `network`
  - `query`
- **Dial tools**:
  - `env`
  - `network`
  - `storage`
  - `query`
  - `highlight-updates-modal`

You can open the devtools bubble, switch tools, and inspect live data while you interact with the app.

### REST API demo (`restful-api.dev`)

The `DemoQuery` component uses **TanStack React Query** to load a list of objects from `https://api.restful-api.dev/objects`, as described in the docs at [`restful-api.dev`](https://restful-api.dev).

- **GET example**:

  - Query key: `['restful-objects']`
  - Endpoint: `GET https://api.restful-api.dev/objects`
  - UI: a list of item names and a **“Refetch”** button
  - You can inspect these requests in:
    - Buoy **Network** tool
    - Buoy **React Query** tool

- **POST example**:

  - Triggered by the **“Create random MacBook”** button
  - Endpoint: `POST https://api.restful-api.dev/objects`
  - Payload shape:

    ```json
    {
      "name": "Apple MacBook Pro 16",
      "data": {
        "year": 2019,
        "price": 1849.99,
        "CPU model": "Intel Core i9",
        "Hard disk size": "1 TB"
      }
    }
    ```

  - The code randomizes the `year` and `price` for each request.
  - The POST is implemented as a **React Query mutation**, which:
    - Returns the created object’s `id` and `name`
    - Invalidates the `['restful-objects']` query so the list refreshes

### AsyncStorage demo

The `AsyncStorageExample` component shows a simple counter stored in AsyncStorage:

- Seeded on first mount with:
  - `@demo/session` — simple JSON object
  - `@demo/counter` — initial value `"1"`
- Button **“Increase counter”**:
  - Reads `@demo/counter`
  - Increments it and writes it back

You can inspect and edit these keys via the Buoy **Storage** tool (AsyncStorage tab).

### MMKV demo + Buoy storage integration

The app also demonstrates **MMKV** integration and Buoy’s MMKV tooling:

- A default MMKV instance is created and **registered**:

  ```ts
  const storage = new MMKV();
  // @ts-ignore – Buoy expects an MMKV-compatible interface
  registerMMKVInstance('mmkv.default', storage);
  ```

- `MMKVExample`:
  - Reads the value of `@demo/mmkvCounter` from MMKV
  - Shows it on screen
  - Button **“Increase MMKV counter”** increments and persists it

In the Buoy **Storage** tool you should now see:

- The `mmkv.default` instance listed
- The `@demo/mmkvCounter` key updating in real time

---

## Files of interest

- **`App.tsx`**: All demo logic lives here:
  - React Query GET/POST demos
  - AsyncStorage and MMKV examples
  - Floating devtools configuration
- **`package.json`**:
  - Buoy packages: `@buoy-gg/core`, `@buoy-gg/network`, `@buoy-gg/react-query`, `@buoy-gg/storage`, `@buoy-gg/env`, `@buoy-gg/highlight-updates`
  - Storage packages: `@react-native-async-storage/async-storage`, `react-native-mmkv`

---

## Troubleshooting

- **Metro / build issues**: Follow the official [React Native troubleshooting](https://reactnative.dev/docs/troubleshooting) guide.
- **MMKV not detected**:
  - Ensure `react-native-mmkv` is installed and linked.
  - Rebuild the native app after adding MMKV.
  - Confirm the Buoy Storage tool shows the `mmkv.default` instance.
- **REST API failures**:
  - Check your device/emulator has network access.
  - Verify `https://api.restful-api.dev/objects` is reachable (see examples on [`restful-api.dev`](https://restful-api.dev)).

If you run into anything unclear in the README or the demo, you can open `App.tsx` and adjust the examples as needed.
