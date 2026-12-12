import { Check, ClipboardCopy, Ellipsis, EllipsisVertical, Menu, Plus, Share, SquarePlus, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useCustomQuestions, useFavorites } from "../hooks";
import { inAppName, phoneBrowser, type PhoneBrowser } from "../utils/browser";
import { makeTransferCode } from "../utils/transfer";
import { secondary } from "./ui";

/** A picture of the button to look for: the icon on a small key, the way it looks in the browser. */
function Key({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <span className="mx-0.5 inline-flex items-center gap-1 rounded-lg border border-plum-200 bg-surface px-1.5 py-0.5 align-middle text-[13px] font-bold text-plum-800 shadow-sm">
      <Icon aria-hidden className="size-4 text-plum-600 dark:text-onplum-soft" /> {label}
    </span>
  );
}

const steps: Record<Exclude<PhoneBrowser, "in-app" | "other">, ReactNode[]> = {
  "ios-safari": [
    <>Tap <Key icon={Share} label="Share" />. If you don't see it, tap <Key icon={Ellipsis} label="•••" /> first, then Share.</>,
    <>Scroll down the list and tap <Key icon={SquarePlus} label="Add to Home Screen" />.</>,
    <>Tap <Key icon={Plus} label="Add" />. Closer is now on your home screen.</>,
  ],
  "ios-chrome": [
    <>Tap <Key icon={Share} label="Share" /> at the right of the address bar.</>,
    <>Tap <Key icon={SquarePlus} label="Add to Home Screen" /> (you may need to scroll).</>,
    <>Tap <Key icon={Plus} label="Add" />. If you don't see it, open this page in Safari instead.</>,
  ],
  "ios-firefox": [
    <>Tap <Key icon={Menu} label="Menu" />, then <Key icon={Share} label="Share" />.</>,
    <>Tap <Key icon={SquarePlus} label="Add to Home Screen" />, then <Key icon={Plus} label="Add" />.</>,
    <>If that option is missing, open this page in Safari instead.</>,
  ],
  "ios-edge": [
    <>Tap <Key icon={Ellipsis} label="•••" />, then <Key icon={Share} label="Share" />.</>,
    <>Tap <Key icon={SquarePlus} label="Add to Home Screen" />, then <Key icon={Plus} label="Add" />.</>,
    <>If that option is missing, open this page in Safari instead.</>,
  ],
  "ios-other": [
    <>The easiest way: open this page in <b>Safari</b>.</>,
    <>Tap <Key icon={Share} label="Share" />, then <Key icon={SquarePlus} label="Add to Home Screen" />.</>,
    <>Tap <Key icon={Plus} label="Add" />.</>,
  ],
  "android-chrome": [
    <>Tap <Key icon={EllipsisVertical} label="⋮" /> at the top right.</>,
    <>Tap <Key icon={SquarePlus} label="Add to Home screen" /> or <b>Install app</b>.</>,
    <>Tap <b>Install</b>. Closer appears with your other apps.</>,
  ],
  samsung: [
    <>Tap <Key icon={Menu} label="☰" /> at the bottom right.</>,
    <>Tap <Key icon={SquarePlus} label="Add page to" />, then <b>Home screen</b>.</>,
    <>Tap <b>Add</b>.</>,
  ],
  "android-firefox": [
    <>Tap <Key icon={EllipsisVertical} label="⋮" />.</>,
    <>Tap <Key icon={SquarePlus} label="Add app to Home screen" /> (it may say <b>Install</b>).</>,
    <>Tap <b>Add</b>.</>,
  ],
  "android-other": [
    <>Open your browser's menu, often <Key icon={EllipsisVertical} label="⋮" /> or <Key icon={Menu} label="☰" />.</>,
    <>Look for <b>Install app</b> or <b>Add to Home screen</b>.</>,
    <>If there isn't one, open this page in <b>Chrome</b>.</>,
  ],
};

export const browserName: Record<PhoneBrowser, string> = {
  "ios-safari": "Safari", "ios-chrome": "Chrome", "ios-firefox": "Firefox", "ios-edge": "Edge", "ios-other": "this browser",
  "android-chrome": "Chrome", samsung: "Samsung Internet", "android-firefox": "Firefox", "android-other": "this browser",
  "in-app": "this app's browser", other: "this browser",
};

/** Copies text, falling back to a selectable box where the clipboard is blocked. */
export function CopyButton({ text, label, done = "Copied" }: { text: string; label: string; done?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState("copied"); } catch { setState("manual"); }
  };
  return (
    <div>
      <button type="button" onClick={() => void copy()} className={secondary}>
        {state === "copied" ? <Check aria-hidden className="size-5" /> : <ClipboardCopy aria-hidden className="size-5" />}
        {state === "copied" ? done : label}
      </button>
      <span role="status" className="sr-only">{state === "copied" ? done : ""}</span>
      {state === "manual" && (
        <textarea readOnly value={text} aria-label="Copy this" onFocus={(e) => e.currentTarget.select()}
          className="mt-2 h-20 w-full rounded-2xl border border-plum-200 bg-page/60 p-2 text-xs" />
      )}
    </div>
  );
}

/** Before installing on iPhone: the installed app starts empty, so offer the code that brings saved things along. */
function BringAlong() {
  const favorites = useFavorites();
  const custom = useCustomQuestions();
  const n = favorites.length + custom.length;
  if (n === 0) return null;
  return (
    <div className="mt-3 rounded-2xl border border-coral-200 bg-coral-50 p-3 text-sm text-ink">
      <p><b>Before you install:</b> on iPhone the home-screen app starts empty. To bring your {n} saved {n === 1 ? "item" : "items"} along, copy your transfer code now and paste it in the app.</p>
      <div className="mt-2"><CopyButton text={makeTransferCode(favorites, custom)} label="Copy transfer code" done="Code copied" /></div>
    </div>
  );
}

/** Step-by-step install help for the browser in use. */
export function InstallSteps({ id, userAgent = navigator.userAgent }: { id?: string; userAgent?: string }) {
  const browser = phoneBrowser(userAgent, navigator.platform, navigator.maxTouchPoints);
  if (browser === "in-app") {
    const app = inAppName(userAgent) ?? "this app";
    const ios = /iPhone|iPad|iPod/i.test(userAgent);
    return (
      <div id={id} className="mt-3 rounded-2xl bg-plum-50 p-3 text-sm text-ink">
        <p><b>You're inside {app}.</b> Its built-in browser can't add apps to your home screen.</p>
        <p className="mt-1">Tap <Key icon={ios ? Ellipsis : EllipsisVertical} label={ios ? "•••" : "⋮"} /> and choose <b>Open in {ios ? "Safari" : "browser"}</b> (or <b>Open in external browser</b>). Or copy the link and paste it into {ios ? "Safari" : "Chrome"}.</p>
        <div className="mt-2"><CopyButton text={window.location.href.split("#")[0]!} label="Copy link" done="Link copied" /></div>
      </div>
    );
  }
  const list = browser === "other" ? steps["android-other"] : steps[browser];
  return (
    <div id={id} className="mt-3 rounded-2xl bg-plum-50 p-3 text-sm text-ink">
      <p className="font-bold">In {browserName[browser]}:</p>
      <ol className="mt-1 space-y-2">
        {list.map((step, i) => (
          <li key={i} className="flex gap-2.5">
            <span aria-hidden className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-plum-600 text-xs font-extrabold text-white">{i + 1}</span>
            <span className="leading-relaxed"><span className="sr-only">Step {i + 1}: </span>{step}</span>
          </li>
        ))}
      </ol>
      {browser.startsWith("ios") && <BringAlong />}
    </div>
  );
}
