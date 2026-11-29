import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  CalendarClock,
  Bookmark,
  FileCheck2,
  Bot,
  ArrowRight,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../api';

export default function Dashboard({
  onSelectOpportunity,
  onNavigate,
  lowBandwidth,
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getDashboard()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error || 'Unable to load dashboard.'}</span>
        </div>
      </div>
    );
  }

  const {
    student,
    profile_completion,
    recommended_opportunities,
    upcoming_deadlines,
    saved_count,
    applications,
    documents_summary,
  } = data;

  return (
    <div className={`mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 ${lowBandwidth ? '' : 'animate-fade-up'}`}>
      {/* Welcome & Profile Completion */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-3xl bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-900 p-6 text-[#FDFBF7] shadow-md lg:col-span-2">
          <span className="inline-block rounded-full bg-amber-400/20 px-3 py-0.5 text-[11px] font-semibold text-amber-200 ring-1 ring-amber-300/30">
            Student Opportunity Hub
          </span>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Welcome back, {student.full_name}!
          </h1>
          <p className="mt-2 max-w-xl text-sm text-teal-100">
            Your personalized opportunity hub is ready. Check your eligibility, prepare documents once, and never miss a deadline.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('discover')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-zinc-950 shadow-xs hover:bg-amber-300"
            >
              Explore Opportunities
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onNavigate('buddy')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
            >
              <Bot className="h-4 w-4 text-amber-300" />
              Ask OpenDoor Buddy
            </button>
          </div>
        </div>

        {/* Profile Completion Card */}
        <div className="flex flex-col justify-between rounded-3xl border border-stone-200 bg-white p-6 shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-zinc-800">Profile Completion</span>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-sm font-extrabold text-amber-900">
                {profile_completion.percentage}%
              </span>
            </div>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-stone-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-800 to-amber-500 transition-all"
                style={{ width: `${profile_completion.percentage}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-zinc-600">
              {profile_completion.percentage === 100
                ? 'Your profile is complete! Match scores and eligibility checks are fully personalized.'
                : `Add ${profile_completion.missing_fields.slice(0, 3).join(', ')} for accurate eligibility checks.`}
            </p>
          </div>
          <button
            onClick={() => onNavigate('profile')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-teal-800 hover:underline"
          >
            {profile_completion.percentage === 100 ? 'Edit Profile →' : 'Complete Profile →'}
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <button
          onClick={() => onNavigate('tracker')}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-2xs transition hover:border-blue-300"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="rounded-lg bg-blue-50 p-1.5 text-blue-600">
              <Bookmark className="h-4 w-4" />
            </span>
            Saved
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{saved_count}</p>
        </button>

        <button
          onClick={() => onNavigate('tracker')}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-2xs transition hover:border-blue-300"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
              <Sparkles className="h-4 w-4" />
            </span>
            Tracked Apps
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{applications.length}</p>
        </button>

        <button
          onClick={() => onNavigate('documents')}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-2xs transition hover:border-blue-300"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="rounded-lg bg-blue-50 p-1.5 text-blue-600">
              <FileCheck2 className="h-4 w-4" />
            </span>
            Docs Prepared
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {documents_summary.prepared}/{documents_summary.total}
          </p>
        </button>

        <button
          onClick={() => onNavigate('tracker')}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-2xs transition hover:border-blue-300"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="rounded-lg bg-amber-50 p-1.5 text-amber-600">
              <CalendarClock className="h-4 w-4" />
            </span>
            Next Deadline
          </div>
          <p className="mt-2 text-sm font-extrabold text-slate-900">
            {upcoming_deadlines[0]?.deadline || 'None'}
          </p>
        </button>
      </div>

      {/* Recommended Opportunities + Upcoming Deadlines */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Recommended for You
            </h2>
            <button
              onClick={() => onNavigate('discover')}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              View All →
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {recommended_opportunities.map((opp) => (
              <div
                key={opp.id}
                onClick={() => onSelectOpportunity(opp.id)}
                className={`cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 ${
                  lowBandwidth
                    ? ''
                    : 'shadow-2xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                    {opp.category}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                    {opp.match_score}% Match
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900 line-clamp-2">
                  {opp.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{opp.organization}</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="flex items-center gap-1 font-semibold text-slate-700">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    {opp.eligibility_status}
                  </span>
                  <span className="text-slate-500">Due {opp.deadline}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Deadlines & Buddy Card */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Upcoming Deadlines</h2>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="divide-y divide-slate-100">
              {upcoming_deadlines.map((opp) => (
                <button
                  key={opp.id}
                  onClick={() => onSelectOpportunity(opp.id)}
                  className="flex w-full items-center justify-between py-3 text-left first:pt-1 last:pb-1 hover:text-blue-700"
                >
                  <div className="pr-3">
                    <p className="text-xs font-semibold text-slate-900 line-clamp-1">
                      {opp.title}
                    </p>
                    <p className="text-[11px] text-slate-500">{opp.category}</p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700">
                    {opp.deadline}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50/50 p-5">
            <h3 className="text-sm font-bold text-emerald-950">
              Need help applying?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-emerald-800">
              PathBridge Buddy can simplify eligibility rules, explain documents, or help draft essays.
            </p>
            <button
              onClick={() => onNavigate('buddy')}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800"
            >
              <Bot className="h-3.5 w-3.5" />
              Open PathBridge Buddy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
