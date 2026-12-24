/**
 * The Firebase web settings. They only say which project to talk to and are meant to be in the browser;
 * firestore.rules is what protects the data. With no settings, sign in does not appear anywhere.
 */
const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;

export const FIREBASE = apiKey && authDomain && projectId && appId ? { apiKey, authDomain, projectId, appId } : null;

/** Set only when testing on a computer with Firebase's local emulators. */
export const AUTH_EMULATOR = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR;

/** Present while someone is signed in, so visitors who never sign in never download Firebase. */
export const SIGNED_IN_FLAG = "billu-sync-on";

/** Google refuses to sign people in inside other apps' built-in browsers and inside our Android app. */
export const inAppBrowser = () => typeof window !== "undefined" && ("BilluApp" in window || /Instagram|FBAN|FBAV|FB_IAB|LinkedInApp|Line\/|Snapchat|; wv\)/i.test(navigator.userAgent));
