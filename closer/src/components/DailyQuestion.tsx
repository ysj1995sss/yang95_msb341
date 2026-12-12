import { Eye, Flame, Share2, Sun, Trophy } from "lucide-react";
import { useMemo, useState } from "react";
import { dailyQuestions } from "../data/dailyQuestions";
import { dailyFor } from "../utils/daily";
import { loadDailyRevealed, saveDailyRevealed } from "../utils/storage";
import { countDay, liveStreak, loadStreak, milestoneAt, nextMilestone, saveStreak } from "../utils/streak";
import { CopyButton } from "./InstallSteps";
import { primary, secondary } from "./ui";

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

/** Today's question: the same all day (by the local date). Read it, talk about it, come back tomorrow.
 *  Opening it each day builds a streak, kept on this device. */
export function DailyQuestion() {
  const { question, dateKey } = useMemo(() => dailyFor(new Date(), dailyQuestions), []);
  const [revealed, setRevealed] = useState(() => loadDailyRevealed(dateKey));
  const [streak, setStreak] = useState(() => {
    const s = loadStreak();
    // Someone who opened today's question before streaks existed still gets today counted.
    return revealed && s.last !== dateKey ? countDay(s, dateKey) : s;
  });
  const [justReached, setJustReached] = useState<number | undefined>();
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const live = liveStreak(streak, dateKey);
  const shareText = `${question.text}\n\nFrom Closer: ${window.location.href.split("#")[0]}`;
  const canShare = typeof navigator.share === "function";

  function reveal() {
    const next = countDay(streak, dateKey);
    setStreak(next);
    saveStreak(next);
    setJustReached(milestoneAt(next.current));
    setRevealed(true);
    saveDailyRevealed(dateKey);
  }

  const goal = nextMilestone(live);
  return (
    <section aria-labelledby="daily-heading" className="rounded-3xl border border-plum-200 bg-plum-50 p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-3">
        <span aria-hidden className="inline-flex size-9 items-center justify-center rounded-xl bg-plum-600 text-white">
          <Sun className="size-5" />
        </span>
        <h2 id="daily-heading" className="font-extrabold">Question of the Day</h2>
        <span className="text-sm text-muted">{today}</span>
        {live > 0 && (
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-sm font-bold text-coral-700 ring-1 ring-coral-200">
            <Flame aria-hidden className="size-4" /> {days(live)} in a row
          </span>
        )}
      </div>

      {!revealed ? (
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="max-w-xl text-lg text-muted">A new question every day. Answer it alone, or ask the person next to you.</p>
            <p className="mt-1 text-sm font-semibold text-muted">
              {live > 0 ? `Open today's to make it ${days(live + 1)} in a row.`
                : streak.best > 0 ? `Start a new streak today. Your best is ${days(streak.best)}.`
                : "Open one every day to build a streak."}
            </p>
          </div>
          <button type="button" onClick={reveal} className={`${primary} shrink-0`}>
            <Eye aria-hidden className="size-5" /> Reveal today's question
          </button>
        </div>
      ) : (
        <div className="mt-4 animate-fade-up">
          <p className="max-w-3xl text-2xl font-extrabold leading-snug text-ink sm:text-3xl">{question.text}</p>
          {justReached ? (
            <p role="status" className="mt-4 inline-flex animate-pop items-center gap-2 rounded-2xl bg-surface px-4 py-2.5 font-bold text-plum-800 ring-1 ring-plum-200">
              <Trophy aria-hidden className="size-5 text-coral-600" /> {justReached} days in a row. That's a milestone.
            </p>
          ) : (
            <p role="status" className="mt-3 text-muted">
              {live > 1 ? `${days(live)} in a row${goal ? `; ${goal - live} more to reach ${goal}` : ""}. ` : ""}A new question arrives tomorrow.
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-start gap-3">
            <CopyButton text={shareText} label="Copy question" done="Question copied" />
            {canShare && (
              <button type="button" onClick={() => void navigator.share({ text: shareText }).catch(() => undefined)} className={secondary}>
                <Share2 aria-hidden className="size-5" /> Send it to someone
              </button>
            )}
          </div>
          {streak.best > live && <p className="mt-1 text-sm text-muted">Your best streak: {days(streak.best)}.</p>}
        </div>
      )}
    </section>
  );
}
