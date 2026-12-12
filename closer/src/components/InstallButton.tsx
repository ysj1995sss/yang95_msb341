import { Download, Smartphone } from "lucide-react";
import { useId, useState } from "react";
import { useInstall } from "../hooks";
import { secondary } from "./ui";

export { InstallSteps as InstallHint } from "./InstallSteps";
import { InstallSteps } from "./InstallSteps";

/** "Install app" where the browser can do it in one tap, a short "Add to Home Screen" hint on iPhone
 *  and Android, and nothing at all once Closer is installed or where installing isn't possible. */
export function InstallButton({ className = secondary }: { className?: string }) {
  const { mode, install } = useInstall();
  const [open, setOpen] = useState(false);
  const hintId = useId();

  if (mode === "installed" || mode === "none") return null;

  if (mode === "prompt") {
    return (
      <button type="button" onClick={() => void install()} className={className}>
        <Download aria-hidden className="size-5" /> Install app
      </button>
    );
  }

  return (
    <div>
      <button type="button" aria-expanded={open} aria-controls={hintId} onClick={() => setOpen((o) => !o)} className={className}>
        <Smartphone aria-hidden className="size-5" /> {mode === "in-app" ? "How to install" : "Add to Home Screen"}
      </button>
      {open && <InstallSteps id={hintId} />}
    </div>
  );
}
