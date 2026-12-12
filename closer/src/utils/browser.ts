// Which phone browser someone is using, so the install steps can match the buttons they actually see.
// Browsers inside other apps (Instagram, Facebook, TikTok…) can't add anything to the home screen,
// so they are named, to tell people which app to leave.

export type PhoneBrowser =
  | "ios-safari" | "ios-chrome" | "ios-firefox" | "ios-edge" | "ios-other"
  | "android-chrome" | "samsung" | "android-firefox" | "android-other"
  | "in-app" | "other";

const inApps: readonly [RegExp, string][] = [
  [/Instagram/i, "Instagram"],
  [/FBAN|FBAV|FB_IAB|FBIOS|\[FB/i, "Facebook"],
  [/Messenger|MESSENGER/, "Messenger"],
  [/musical_ly|TikTok|Bytedance/i, "TikTok"],
  [/LinkedInApp/i, "LinkedIn"],
  [/Snapchat/i, "Snapchat"],
  [/Pinterest/i, "Pinterest"],
  [/Twitter|TwitterAndroid/i, "X"],
  [/\bLine\//, "LINE"],
  [/MicroMessenger/i, "WeChat"],
  [/GSA\//, "the Google app"],
];

/** The app whose built-in browser this is, or null for a normal browser. */
export function inAppName(userAgent: string): string | null {
  for (const [pattern, name] of inApps) if (pattern.test(userAgent)) return name;
  // Android web views mark themselves with "; wv)".
  if (/Android/i.test(userAgent) && /; wv\)/.test(userAgent)) return "this app";
  return null;
}

export function isIOS(userAgent: string, platform?: string, maxTouchPoints?: number): boolean {
  // iPadOS pretends to be a Mac, but a Mac with a touch screen is an iPad.
  return /iPhone|iPad|iPod/i.test(userAgent) || (platform === "MacIntel" && (maxTouchPoints ?? 0) > 1);
}

export function phoneBrowser(userAgent: string, platform?: string, maxTouchPoints?: number): PhoneBrowser {
  if (inAppName(userAgent)) return "in-app";
  if (isIOS(userAgent, platform, maxTouchPoints)) {
    if (/CriOS/.test(userAgent)) return "ios-chrome";
    if (/FxiOS/.test(userAgent)) return "ios-firefox";
    if (/EdgiOS/.test(userAgent)) return "ios-edge";
    if (/Safari/.test(userAgent) && !/OPiOS|YaBrowser|DuckDuckGo|Brave/i.test(userAgent)) return "ios-safari";
    return "ios-other";
  }
  if (/Android/i.test(userAgent)) {
    if (/SamsungBrowser/i.test(userAgent)) return "samsung";
    if (/Firefox/i.test(userAgent)) return "android-firefox";
    if (/Chrome/i.test(userAgent) && !/OPR|EdgA|YaBrowser|DuckDuckGo/i.test(userAgent)) return "android-chrome";
    return "android-other";
  }
  return "other";
}
