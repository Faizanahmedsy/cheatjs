import { BASE_PATH } from "./base-path";

/**
 * The Android app: this website in a WebView, built from apps/billu-class in the playground repo.
 * For a new version: put the new file in public/ and change the version and size here.
 */
export const ANDROID_APP = { version: "1.0", size: "176 KB", file: `${BASE_PATH}/billu-class.apk` } as const;

/**
 * Runs before anything else on every page. Inside the app it loads the code that connects read-aloud,
 * sharing and downloads to Android, and marks <html> with "in-app". In a normal browser it does nothing.
 */
export const APP_SCRIPT = `try{if(window.BilluApp&&BilluApp.js)(0,eval)(BilluApp.js())}catch(e){}`;
