import Image from "next/image";
import Link from "next/link";
import { ARCHIVED, BILLU, SITE_NAME, STEP_LABEL, STEP_ORDER, SUBJECTS } from "@/lib/subjects";
import { BASE_PATH } from "@/lib/base-path";
import { Icon3D, STEP_COLOR, STEP_ICON, SUBJECT_ICON } from "@/components/ui/Icon3D";

const HEAD = "mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500";
const LINK = "text-slate-300 transition-colors hover:text-orange-300";

/** Every page ends with this: a start-here band, the subjects, the Ustad Billu links and the old pages. */
export function SiteFooter() {
  return (
    <footer data-chrome className="mt-16 border-t border-slate-800 bg-slate-950/60 px-4 pb-8 pt-10 text-sm text-slate-400">
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col items-start gap-5 rounded-3xl border border-orange-400/30 bg-orange-400/10 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${BASE_PATH}/cats/billu-books.webp`} alt="" aria-hidden="true" width={84} height={84} loading="lazy" className="h-[84px] w-[84px] shrink-0 object-contain" />
            <div>
              <p className="text-lg font-semibold text-slate-50">New here? Start with the big picture.</p>
              <p className="mt-1 text-slate-300">Visuals explain DSA, AI, backend, AWS, React and CS subjects with simple pictures. Free, no sign up needed.</p>
            </div>
          </div>
          <Link href="/explainers" className="shrink-0 rounded-full bg-orange-400 px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-orange-300">Open Visuals</Link>
        </div>

        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.6fr_1.2fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <Image src={BILLU.mascot} alt="Ustad Billu, a white cat with gold glasses and a red cap" width={44} height={44} className="h-11 w-11 shrink-0 rounded-2xl bg-[#fdf3dc] object-contain p-1" />
              <p className="font-headline text-lg font-bold text-slate-50">{SITE_NAME}</p>
            </div>
            <p className="mt-3 max-w-xs text-slate-400">
              Free visual lessons from <span className="text-orange-300">Ustad Billu</span>, the cat who explains tech in simple Hindi.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={BILLU.youtube} target="_blank" rel="noopener noreferrer" className="rounded-full bg-gradient-to-r from-orange-500 to-rose-500 px-4 py-1.5 text-xs font-semibold text-white hover:brightness-110">YouTube</a>
              <a href={BILLU.instagram} target="_blank" rel="noopener noreferrer" className="rounded-full border border-slate-700 px-4 py-1.5 text-xs text-slate-200 hover:border-orange-300">Instagram</a>
              <a href={BILLU.site} target="_blank" rel="noopener noreferrer" className="rounded-full border border-slate-700 px-4 py-1.5 text-xs text-slate-200 hover:border-orange-300">ustadbillu.in</a>
            </div>
          </div>

          <div>
            <p className={HEAD}>Subjects</p>
            <ul className="grid grid-cols-1 gap-2">
              {SUBJECTS.map((s) => (
                <li key={s.id}>
                  <Link href={s.tabs[0].href} className={`flex items-center gap-2.5 ${LINK}`}>
                    <span className="grid h-7 w-7 shrink-0 place-items-center">
                      <Icon3D name={SUBJECT_ICON[s.id]} size={24} />
                    </span>
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className={HEAD}>The four steps</p>
            <ul className="space-y-2">
              {STEP_ORDER.map((k) => (
                <li key={k} className="flex items-center gap-2.5">
                  <Icon3D name={STEP_ICON[k]} size={22} />
                  <span className={`font-semibold ${STEP_COLOR[k].text}`}>{STEP_LABEL[k]}</span>
                </li>
              ))}
            </ul>
            <p className={`${HEAD} mt-6`}>Study</p>
            <ul className="space-y-2">
              <li><Link href="/study" className={LINK}>My progress</Link></li>
              <li><Link href="/flashcards" className={LINK}>All flashcards</Link></li>
              <li><Link href="/interview-questions" className={LINK}>Interview questions</Link></li>
              <li><Link href="/dsa-questions" className={LINK}>DSA questions</Link></li>
              <li data-install><Link href="/app" className={LINK}>Android app</Link></li>
            </ul>
          </div>

          <div>
            <p className={HEAD}>Archived</p>
            <ul className="space-y-2">
              {ARCHIVED.map((a) => (
                <li key={a.href}><Link href={a.href} className="text-slate-500 transition-colors hover:text-orange-300">{a.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-800 pt-5 text-xs text-slate-500 sm:flex-row">
          <p>
            Made by{" "}
            <a href="https://faizansaiyed.in" target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-orange-300">Faizan Saiyed</a>
            {" "}· {SITE_NAME} (formerly Cheat JS) · © {new Date().getFullYear()}
          </p>
          <p>No sign up needed · No credit card · No ads</p>
        </div>
      </div>
    </footer>
  );
}
