import { ArrowLeftRight, Download } from "lucide-react";
import { useId, useState } from "react";
import { useCustomQuestions, useFavorites } from "../hooks";
import { customQuestions } from "../utils/custom";
import { favorites as favoriteStore } from "../utils/storage";
import { applyTransferCode, makeTransferCode, type TransferResult } from "../utils/transfer";
import { CopyButton } from "./InstallSteps";
import { secondary } from "./ui";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Paste box: adds a transfer code's favorites and questions to this browser. */
export function PasteCode({ onDone }: { onDone?: (r: TransferResult) => void }) {
  const id = useId();
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const bring = () => {
    const r = applyTransferCode(text, { favorites: favoriteStore, custom: customQuestions });
    if (!r) { setMessage("That doesn't look like a Closer transfer code. It starts with CLOSER1."); return; }
    setText("");
    setMessage(r.favorites + r.questions === 0 ? "Everything in that code is already here." :
      `Added ${plural(r.favorites, "favorite", "favorites")} and ${plural(r.questions, "question", "questions")}.`);
    onDone?.(r);
  };
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-muted">Paste a transfer code</label>
      <textarea id={id} value={text} onChange={(e) => setText(e.target.value)} rows={2} autoComplete="off" spellCheck={false}
        placeholder="CLOSER1.…" className="mt-1 w-full rounded-2xl border border-plum-200 bg-page/60 p-3 text-[16px]" />
      <button type="button" onClick={bring} disabled={!text.trim()} className={`${secondary} mt-2`}><Download aria-hidden className="size-5" /> Bring them in</button>
      <p role="status" className="mt-2 text-sm font-semibold">{message}</p>
    </div>
  );
}

/** Library: move favorites and own questions to another browser, or into the installed app. */
export function TransferPanel() {
  const favorites = useFavorites();
  const custom = useCustomQuestions();
  const has = favorites.length + custom.length > 0;
  return (
    <section aria-labelledby="transfer-heading" className="mt-10 rounded-3xl border border-plum-100 bg-surface/80 p-5 shadow-sm sm:p-6">
      <h2 id="transfer-heading" className="flex items-center gap-2 text-xl font-extrabold"><ArrowLeftRight aria-hidden className="size-5 text-plum-600 dark:text-onplum-soft" /> Move your saved things</h2>
      <p className="mt-2 text-[15px] text-muted">
        Favorites and your own questions live in one browser. To move them to another browser, another phone, or the Closer app on your iPhone's
        home screen, copy your transfer code here and paste it there. Nothing is uploaded.
      </p>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-muted">{has ? `${plural(favorites.length, "favorite", "favorites")} and ${plural(custom.length, "question", "questions")} here` : "Nothing saved here yet"}</p>
          {has && <div className="mt-1"><CopyButton text={makeTransferCode(favorites, custom)} label="Copy transfer code" done="Code copied" /></div>}
        </div>
        <PasteCode />
      </div>
    </section>
  );
}
