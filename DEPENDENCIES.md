# Required Dependencies for Campus Polls App

Add these dependencies to your package.json:

```bash
# Install Supabase and AsyncStorage
npm install @supabase/supabase-js @react-native-async-storage/async-storage

# Optional: For SVG icons (if you prefer SVG over Unicode checkmarks)
npm install react-native-svg
```

## Complete package.json dependencies section:

```json
{
  "dependencies": {
    "@expo/vector-icons": "^15.0.2",
    "@react-navigation/bottom-tabs": "^7.4.0",
    "@react-navigation/elements": "^2.6.3",
    "@react-navigation/native": "^7.1.8",
    "@react-native-async-storage/async-storage": "^1.21.0",
    "@supabase/supabase-js": "^2.38.5",
    "expo": "~54.0.11",
    "expo-constants": "~18.0.9",
    "expo-font": "~14.0.8",
    "expo-haptics": "~15.0.7",
    "expo-image": "~3.0.8",
    "expo-linking": "~8.0.8",
    "expo-router": "~6.0.9",
    "expo-splash-screen": "~31.0.10",
    "expo-status-bar": "~3.0.8",
    "expo-symbols": "~1.0.7",
    "expo-system-ui": "~6.0.7",
    "expo-web-browser": "~15.0.8",
    "nativewind": "^4.2.1",
    "prettier-plugin-tailwindcss": "^0.5.14",
    "react": "19.1.0",
    "react-dom": "19.1.0",
    "react-native": "0.81.4",
    "react-native-gesture-handler": "~2.28.0",
    "react-native-reanimated": "~3.17.4",
    "react-native-safe-area-context": "^5.4.0",
    "react-native-screens": "~4.16.0",
    "react-native-svg": "^14.1.0",
    "react-native-web": "~0.21.0",
    "react-native-worklets": "0.5.1",
    "tailwindcss": "^3.4.17"
  }
}
```

## NativeWind Configuration

Your `tailwind.config.js` should look like this:

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Add custom colors if needed
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        }
      }
    },
  },
  plugins: [],
}
```

## Metro Configuration (metro.config.js)

Ensure your `metro.config.js` includes NativeWind:

```javascript
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname)

module.exports = withNativeWind(config, { input: './app/globals.css' })
```

## Setup Steps:

1. Run: `npm install @supabase/supabase-js @react-native-async-storage/async-storage`
2. Update your Supabase credentials in `src/lib/supabase.js`
3. Run the SQL setup from `supabase.sql` in your Supabase dashboard
4. Start the app: `npx expo start`

## NativeWind Global Styles (app/globals.css)

Make sure your `app/globals.css` includes:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```