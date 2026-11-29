import React, { useEffect, useState } from 'react';
import {
  CalendarClock,
  Bookmark,
  Trash2,
  Loader2,
  Bell,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../api';

const STATUS_OPTIONS = [
  'Interested',
  'Saved',
  'In Progress',
  'Applied',
  'Selected',
  'Not Selected',
];

const STATUS_COLORS = {
  Interested: 'bg-slate-100 text-slate-700',
  Saved: 'bg-blue-50 text-blue-700',
  'In Progress': 'bg-amber-50 text-amber-800',
  Applied: 'bg-indigo-50 text-indigo-700',
  Selected: 'bg-emerald-100 text-emerald-800',
  'Not Selected': 'bg-rose-50 text-rose-700',
};

export default function DeadlineTracker({ onSelectOpportunity }) {
  const [applications, setApplications] = useState([]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [appsRes, savedRes] = await Promise.all([
        api.getApplications(),
        api.getSaved(),
      ]);
      setApplications(appsRes.applications || []);
      setSaved(savedRes.saved_opportunities || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (oppId, status) => {
    try {
      await api.updateApplication({ opportunity_id: oppId, status });
      const target = applications.find((a) => a.opportunity_id === oppId);
      setApplications((prev) =>
        prev.map((a) => (a.opportunity_id === oppId ? { ...a, status } : a))
      );
      if (status === 'Applied' && target?.opportunity?.application_link) {
        setFeedback('Updated status to "Applied". Opening application link...');
        window.open(target.opportunity.application_link, '_blank', 'noopener,noreferrer');
      } else {
        setFeedback(`Updated status to "${status}".`);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSetReminder = async (oppId, date) => {
    if (!date) return;
    try {
      const res = await api.createReminder({ opportunity_id: oppId, remind_on: date });
      setApplications((prev) =>
        prev.map((a) =>
          a.opportunity_id === oppId ? { ...a, reminder: res.reminder } : a
        )
      );
      setFeedback(`Reminder set for ${date}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUnsave = async (oppId) => {
    try {
      await api.unsaveOpportunity(oppId);
      setSaved((prev) => prev.filter((s) => s.id !== oppId));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Deadline &amp; Application Tracker
        </h1>
        <p className="text-sm text-slate-600">
          Track your saved opportunities, update application stages, and set deadline reminders.
        </p>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          {feedback}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* Applications Table / Cards */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-zinc-900">
          <CalendarClock className="h-5 w-5 text-teal-800" />
          Tracked Applications ({applications.length})
        </h2>

        {applications.length === 0 ? (
          <p className="text-sm text-slate-500">
            No tracked applications yet. Open any opportunity and click Save or update its status!
          </p>
        ) : (
          <div className="space-y-3">
            {applications.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
              >
                <div
                  onClick={() => onSelectOpportunity(item.opportunity_id)}
                  className="cursor-pointer space-y-1"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        STATUS_COLORS[item.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {item.status}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {item.opportunity.category}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 hover:text-blue-700">
                    {item.opportunity.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Deadline: <strong className="text-slate-700">{item.opportunity.deadline}</strong>
                    {item.reminder && (
                      <span className="ml-3 inline-flex items-center gap-1 text-emerald-700">
                        <Bell className="h-3 w-3" /> Reminder: {item.reminder.remind_on}
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={item.status}
                    onChange={(e) =>
                      handleStatusChange(item.opportunity_id, e.target.value)
                    }
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <input
                    type="date"
                    defaultValue={
                      item.reminder?.remind_on || item.opportunity.deadline
                    }
                    onChange={(e) =>
                      handleSetReminder(item.opportunity_id, e.target.value)
                    }
                    className="rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs"
                    title="Set reminder date"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Saved Opportunities */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
          <Bookmark className="h-5 w-5 text-emerald-600" />
          Saved Opportunities ({saved.length})
        </h2>

        {saved.length === 0 ? (
          <p className="text-sm text-slate-500">
            You haven’t saved any opportunities yet.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((opp) => (
              <div
                key={opp.id}
                className="flex items-start justify-between rounded-xl border border-slate-200 p-4"
              >
                <div
                  onClick={() => onSelectOpportunity(opp.id)}
                  className="cursor-pointer pr-2"
                >
                  <p className="text-xs font-semibold text-blue-700">{opp.category}</p>
                  <h3 className="mt-1 text-sm font-bold text-slate-900 hover:text-blue-700">
                    {opp.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">Due {opp.deadline}</p>
                </div>
                <button
                  onClick={() => handleUnsave(opp.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Remove from saved"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
