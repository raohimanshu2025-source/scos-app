import type { CapacitorConfig } from "@capacitor/cli";

// Android test app of the My Kanpur prototype (demo data, not on Google Play).
const config: CapacitorConfig = {
  // Permanent once published on a store; change only before the first upload.
  appId: "in.mykanpur.prototype",
  appName: "My Kanpur",
  webDir: "dist",
  plugins: {
    SplashScreen: { launchShowDuration: 1200, backgroundColor: "#7C3AED", showSpinner: false, androidScaleType: "CENTER_CROP" },
    StatusBar: { style: "DARK", backgroundColor: "#7C3AED" },
  },
  android: { allowMixedContent: false },
};

export default config;
