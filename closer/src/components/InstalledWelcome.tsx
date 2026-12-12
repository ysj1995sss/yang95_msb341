import { PartyPopper } from "lucide-react";
import { useState } from "react";
import { useCustomQuestions, useFavorites, useInstall, useSetting } from "../hooks";
import { isIOS } from "../utils/browser";
import { createSetting, isBoolean } from "../utils/settings";
import { PasteCode } from "./TransferPanel";
import { primary } from "./ui";

export const welcomedSetting = createSetting<boolean>("closer.installed.welcomed", false, isBoolean);

/** The first time Closer opens from the home screen: confirm it worked, and on iPhone (where the app
 *  starts with empty storage) offer to bring favorites over from the browser. */
export function InstalledWelcome() {
  const { mode } = useInstall();
  const welcomed = useSetting(welcomedSetting);
  const empty = useFavorites().length + useCustomQuestions().length === 0;
  // Decided once, so the box (and its "Added …" message) stays after a paste fills the app.
  const [offerPaste] = useState(empty);
  if (mode !== "installed" || welcomed) return null;
  const iphone = isIOS(navigator.userAgent, navigator.platform, navigator.maxTouchPoints);
  return (
    <section aria-labelledby="welcome-heading" className="mx-auto mt-4 max-w-6xl px-4 sm:px-6">
      <div className="animate-fade-up rounded-3xl border border-emerald-200 bg-surface p-5 shadow-sm">
        <h2 id="welcome-heading" className="flex items-center gap-2 text-xl font-extrabold">
          <PartyPopper aria-hidden className="size-6 text-emerald-600" /> You're in the app
        </h2>
        <p className="mt-1 text-[15px] text-muted">Closer is on your home screen now. Open it from there any time; it works without a connection too.</p>
        {iphone && offerPaste && (
          <div className="mt-4 rounded-2xl bg-plum-50 p-4">
            <p className="text-[15px]"><b>Saved favorites in Safari?</b> The app keeps its own copy, so bring them over: copy your transfer code in Safari (Library, then Move your saved things) and paste it here.</p>
            <div className="mt-3"><PasteCode /></div>
          </div>
        )}
        <button type="button" onClick={() => welcomedSetting.set(true)} className={`${primary} mt-4`}>Got it</button>
      </div>
    </section>
  );
}
