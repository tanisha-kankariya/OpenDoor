import React, { useEffect, useState } from 'react';
import {
  Search,
  Radar,
  Calendar,
  ExternalLink,
  Bookmark,
  Loader2,
  Info,
  Sparkles,
} from 'lucide-react';
import { api } from '../api';

const CATEGORIES = [
  'All',
  'Scholarships',
  'Internships',
  'Fellowships',
  'Competitions and hackathons',
  'Free courses and certifications',
  'Mentorship programmes',
];

export default function OpportunityDiscovery({
  student,
  onSelectOpportunity,
  onRequireAuth,
  lowBandwidth,
  t,
}) {
  const [opportunities, setOpportunities] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('match_score');
  const [radarOnly, setRadarOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const fetchOpportunities = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.listOpportunities({
        category,
        search,
        sort,
        radarOnly,
      });
      setOpportunities(res.opportunities || []);
      setNotice(res.sample_data_notice || '');
    } catch (err) {
      setError(err.message || 'Failed to load opportunities.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOpportunities();
    }, 200);
    return () => clearTimeout(timer);
  }, [category, search, sort, radarOnly, student]);

  const handleToggleSave = async (e, opp) => {
    e.stopPropagation();
    if (!student) {
      onRequireAuth();
      return;
    }
    try {
      if (opp.is_saved) {
        await api.unsaveOpportunity(opp.id);
      } else {
        await api.saveOpportunity(opp.id);
      }
      setOpportunities((prev) =>
        prev.map((item) =>
          item.id === opp.id ? { ...item, is_saved: !item.is_saved } : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className={`mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 ${lowBandwidth ? '' : 'animate-fade-up'}`}>
      {/* Header & Sample Notice */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {t.discover.title}
          </h1>
          <p className="text-sm text-slate-600">
            {t.discover.subtitle}
          </p>
        </div>

        <button
          onClick={() => setRadarOnly(!radarOnly)}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
            radarOnly
              ? 'border-amber-500 bg-amber-500 text-zinc-950'
              : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
          }`}
        >
          <Radar className="h-4 w-4" />
          {t.discover.radar} {radarOnly ? '(On)' : ''}
        </button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs font-medium text-blue-800">
          <Info className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Search & Sort Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.discover.searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="match_score">Sort: Best Match</option>
          <option value="deadline">Sort: Earliest Deadline</option>
          <option value="newest">Sort: Recently Verified</option>
        </select>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              category === cat
                ? 'bg-teal-900 text-[#FDFBF7]'
                : 'border border-stone-200 bg-white text-zinc-600 hover:bg-stone-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
        </div>
      ) : opportunities.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
          No opportunities matched your filters. Try clearing your search or turning off Opportunity Radar.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {opportunities.map((opp) => (
            <div
              key={opp.id}
              onClick={() => onSelectOpportunity(opp.id)}
              className={`flex cursor-pointer flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 ${
                lowBandwidth
                  ? ''
                  : 'card-elevated hover:border-teal-300'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {opp.category}
                    </span>
                    {opp.is_hidden_gem && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <Sparkles className="h-3 w-3" />
                        Radar Pick
                      </span>
                    )}
                  </div>
                  <button
                    onClick={(e) => handleToggleSave(e, opp)}
                    className={`rounded-lg p-1.5 ${
                      opp.is_saved
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                    }`}
                    title={opp.is_saved ? 'Saved' : 'Save Opportunity'}
                  >
                    <Bookmark className="h-4 w-4" fill={opp.is_saved ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <h3 className="mt-3 text-base font-bold text-slate-900">
                  {opp.title}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {opp.organization}
                </p>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                  {opp.description}
                </p>

                <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs">
                  <p className="font-semibold text-slate-700">Eligibility:</p>
                  <p className="mt-0.5 text-slate-600 line-clamp-2">
                    {opp.eligibility_summary}
                  </p>
                  <p className="mt-2 font-semibold text-emerald-800">
                    Benefits: <span className="font-normal">{opp.benefits}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 font-medium text-slate-600">
                    <Calendar className="h-3.5 w-3.5 text-blue-600" />
                    Deadline: {opp.deadline}
                  </span>
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
                    {opp.match_score}% Match
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Verified: {opp.last_verified_date}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-blue-600">
                    Check Eligibility <ExternalLink className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
