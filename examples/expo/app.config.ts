import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Noon",
  slug: "noon-example",
  version: "0.1.0",
  platforms: ["ios", "android"],
  userInterfaceStyle: "light",
  ios: { bundleIdentifier: "dev.noon.example" },
  android: { package: "dev.noon.example" },
};

export default config;
