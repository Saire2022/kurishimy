import { Asset } from "expo-asset";

let artworkUrl: Promise<string | undefined> | null = null;

/**
 * A URL for the lock-screen / Now Playing artwork. The native side loads
 * artwork from a URL, never a bundled asset id, so the app icon is copied to
 * a local file first. Resolves once per launch; undefined if that fails, in
 * which case the lock screen simply shows no artwork.
 */
export function loadLockScreenArtworkUrl(): Promise<string | undefined> {
  if (!artworkUrl) {
    artworkUrl = Asset.fromModule(require("../../../assets/images/icon.png"))
      .downloadAsync()
      .then((asset) => asset.localUri ?? asset.uri)
      .catch((err) => {
        console.warn("Could not load lock-screen artwork:", err);
        return undefined;
      });
  }
  return artworkUrl;
}
