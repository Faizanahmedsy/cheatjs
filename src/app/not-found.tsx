import Link from "next/link";
import { BASE_PATH } from "@/lib/base-path";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-16 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${BASE_PATH}/cats/billu-books.webp`} alt="" aria-hidden="true" width={220} height={220} className="h-[220px] w-[220px] object-contain" />
      <h1 className="mt-4 text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-sm opacity-80">Billu looked everywhere and could not find this page. It may have moved.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-full bg-orange-400 px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-orange-300">Back to Billu Class</Link>
        <Link href="/explainers" className="rounded-full border border-slate-700 px-5 py-2.5 text-sm font-semibold hover:bg-slate-800">Open Bird&apos;s Eye</Link>
      </div>
    </main>
  );
}
