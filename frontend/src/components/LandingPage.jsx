import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Bot,
  CalendarClock,
  ShieldCheck,
} from 'lucide-react';

export default function LandingPage({ onGetStarted, onExplore, lowBandwidth, t }) {
  const copy = t.landing;

  return (
    <div className="bg-[#FDFBF7]">
      {/* Clean, Spacious Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className={`lg:col-span-7 ${lowBandwidth ? '' : 'animate-fade-up'}`}>
            <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              {copy.badge}
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl sm:leading-[1.12]">
              {copy.headlineStart}{' '}
              <span className="text-teal-800">{copy.headlineHighlight}</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg">
              {copy.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={onGetStarted}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-900 px-6 py-3.5 text-sm font-semibold text-[#FDFBF7] transition hover:bg-teal-950"
              >
                {copy.ctaStart}
                <ArrowRight className="h-4 w-4 text-amber-400" />
              </button>
              <button
                onClick={onExplore}
                className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-zinc-800 transition hover:bg-stone-50"
              >
                {copy.ctaExplore}
              </button>
            </div>
          </div>

          {/* Single Clean Example Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-teal-800">
                  {copy.sampleBadge}
                </span>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                  95% Match
                </span>
              </div>

              <h3 className="mt-3 text-lg font-bold text-zinc-900">
                {copy.sampleTitle}
              </h3>
              <p className="mt-1 text-sm text-zinc-500">
                {copy.sampleBenefit}
              </p>

              <div className="mt-5 space-y-2.5 border-t border-stone-100 pt-4 text-sm text-zinc-700">
                <p className="flex items-center gap-2 font-medium text-teal-900">
                  <CheckCircle2 className="h-4 w-4 text-teal-700" />
                  {copy.sampleEligible}
                </p>
                <p className="text-xs text-zinc-500">
                  {copy.sampleDocs}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simple 3-Column Overview */}
      <section className="border-t border-stone-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-zinc-900 sm:text-3xl">
            {copy.howTitle}
          </h2>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            <div className="space-y-2.5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-800">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-zinc-900">
                {copy.card1Title}
              </h3>
              <p className="text-sm leading-relaxed text-zinc-600">
                {copy.card1Desc}
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Bot className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-zinc-900">
                {copy.card2Title}
              </h3>
              <p className="text-sm leading-relaxed text-zinc-600">
                {copy.card2Desc}
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-800">
                <CalendarClock className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-zinc-900">
                {copy.card3Title}
              </h3>
              <p className="text-sm leading-relaxed text-zinc-600">
                {copy.card3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
