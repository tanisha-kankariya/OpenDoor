import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Bookmark,
  Bot,
  Globe,
  FileText,
  CalendarClock,
  ExternalLink,
  Loader2,
  ShieldCheck,
  SlidersHorizontal,
  ShieldAlert,
} from 'lucide-react';
import { api } from '../api';

const LANGUAGES = [
  'English',
  'Hindi',
  'Tamil',
  'Telugu',
  'Bengali',
  'Marathi',
  'Kannada',
];

const APP_STATUSES = [
  'Interested',
  'Saved',
  'In Progress',
  'Applied',
  'Selected',
  'Not Selected',
];

export default function OpportunityDetailModal({
  oppId,
  student,
  onClose,
  onRequireAuth,
  onAskBuddy,
}) {
  const [opp, setOpp] = useState(null);
  const [eligibility, setEligibility] = useState(null);
  const [checkingElig, setCheckingElig] = useState(false);
  const [language, setLanguage] = useState('English');
  const [translation, setTranslation] = useState(null);
  const [translating, setTranslating] = useState(false);
  const [appStatus, setAppStatus] = useState('Interested');
  const [remindDate, setRemindDate] = useState('');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [simPct, setSimPct] = useState(70);
  const [simSkills, setSimSkills] = useState([]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!oppId) return;
    let active = true;
    setLoading(true);
    setEligibility(null);
    setTranslation(null);
    setLanguage('English');
    setFeedback('');

    api
      .getOpportunity(oppId)
      .then((res) => {
        if (active) {
          setOpp(res);
          setRemindDate(res.deadline);
          setSimPct(student?.academic_percentage ?? 65);
          setSimSkills(student?.skills || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [oppId]);

  if (!oppId) return null;

  const handleCheckEligibility = async () => {
    setCheckingElig(true);
    try {
      const res = await api.checkEligibility(oppId);
      setEligibility(res);
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setCheckingElig(false);
    }
  };

  const handleTranslate = async (lang) => {
    setLanguage(lang);
    if (lang === 'English') {
      setTranslation(null);
      return;
    }
    setTranslating(true);
    try {
      const res = await api.translateOpportunity(oppId, lang);
      setTranslation(res);
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async () => {
    if (!student) return onRequireAuth();
    try {
      if (opp.is_saved) {
        await api.unsaveOpportunity(opp.id);
        setOpp({ ...opp, is_saved: false });
        setFeedback('Removed from saved opportunities.');
      } else {
        await api.saveOpportunity(opp.id);
        setOpp({ ...opp, is_saved: true });
        setFeedback('Saved to your Deadline Tracker!');
      }
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!student) return onRequireAuth();
    setAppStatus(newStatus);
    try {
      await api.updateApplication({ opportunity_id: opp.id, status: newStatus });
      if (newStatus === 'Applied' && opp.application_link) {
        setFeedback('Status updated to "Applied". Redirecting to the application portal...');
        window.open(opp.application_link, '_blank', 'noopener,noreferrer');
      } else {
        setFeedback(`Application status updated to "${newStatus}".`);
      }
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const handleSetReminder = async () => {
    if (!student) return onRequireAuth();
    if (!remindDate) return;
    try {
      await api.createReminder({ opportunity_id: opp.id, remind_on: remindDate });
      setFeedback(`Reminder set for ${remindDate}.`);
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const statusBadge = (status) => {
    if (status === 'Eligible') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> Eligible
        </span>
      );
    }
    if (status === 'Not eligible') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
          <XCircle className="h-4 w-4" /> Not eligible
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
        <HelpCircle className="h-4 w-4" /> More information required
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6">
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7">
        <button
          onClick={onClose}
          className="sticky float-right top-0 rounded-lg bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        {loading || !opp ? (
          <div className="flex min-h-[250px] items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Top Header */}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                  {opp.category}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  Sample Demo Data
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  {opp.match_score}% Match
                </span>
              </div>

              <h2 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">
                {opp.title}
              </h2>
              <p className="text-sm font-medium text-slate-600">
                {opp.organization} • Deadline: <strong className="text-slate-900">{opp.deadline}</strong>
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Source: {opp.source_name} • Last verified: {opp.last_verified_date}
              </p>
            </div>

            {feedback && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">
                {feedback}
              </div>
            )}

            {/* Regional Language Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <Globe className="h-4 w-4 text-blue-600" />
                Regional Language Support:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => handleTranslate(lang)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                      language === lang
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {translating ? (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" /> Translating into {language}...
              </div>
            ) : translation ? (
              <div className="whitespace-pre-line rounded-xl border border-blue-200 bg-blue-50/50 p-4 text-xs leading-relaxed text-slate-800">
                {translation.translated_block}
                {translation.note && (
                  <p className="mt-2 text-[11px] italic text-slate-500">{translation.note}</p>
                )}
              </div>
            ) : (
              <div className="space-y-3 text-sm text-slate-700">
                <p>{opp.description}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 p-3.5">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Eligibility Criteria
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {opp.eligibility_summary}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                      Benefits &amp; Rewards
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-900">
                      {opp.benefits}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* AI-Powered Eligibility Checker */}
            <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-zinc-900">
                    <ShieldCheck className="h-4 w-4 text-teal-800" />
                    AI-Powered Eligibility Checker
                  </h3>
                  <p className="text-xs text-zinc-600">
                    Compares your profile against verified rules + transparent match score.
                  </p>
                </div>
                <button
                  onClick={handleCheckEligibility}
                  disabled={checkingElig}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-900 px-4 py-2 text-xs font-semibold text-[#FDFBF7] hover:bg-teal-950 disabled:opacity-60"
                >
                  {checkingElig && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Check My Eligibility
                </button>
              </div>

              {eligibility && (
                <div className="mt-4 space-y-4 border-t border-blue-200 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {statusBadge(eligibility.status)}
                    <span className="text-xs font-bold text-blue-800">
                      Transparent Match Score: {eligibility.match_score}%
                    </span>
                  </div>

                  {/* AI Explanation */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
                    <p className="mb-1 font-bold text-slate-900">
                      AI Explanation ({eligibility.ai_mode === 'demo' ? 'Demo Mode' : eligibility.ai_mode}):
                    </p>
                    <p>{eligibility.ai_explanation}</p>
                  </div>

                  {/* Satisfied & Why Not Eligible */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-white p-3.5 text-xs">
                      <p className="font-bold text-emerald-800">Requirements Satisfied</p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-700">
                        {eligibility.satisfied_requirements.length > 0 ? (
                          eligibility.satisfied_requirements.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))
                        ) : (
                          <li>None verified yet.</li>
                        )}
                      </ul>
                    </div>

                    <div className="rounded-xl bg-white p-3.5 text-xs">
                      <p className="font-bold text-rose-700">Why Not Eligible? / Missing</p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-700">
                        {eligibility.missing_requirements.length > 0 ? (
                          eligibility.missing_requirements.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))
                        ) : eligibility.missing_profile_fields.length > 0 ? (
                          eligibility.missing_profile_fields.map((f, idx) => (
                            <li key={idx}>Profile missing: {f}</li>
                          ))
                        ) : (
                          <li className="text-emerald-700">No missing requirements!</li>
                        )}
                      </ul>
                    </div>
                  </div>

                  {/* Match Breakdown */}
                  <div className="rounded-xl bg-white p-3.5 text-xs">
                    <p className="mb-2 font-bold text-slate-800">Match Score Breakdown</p>
                    <div className="space-y-1.5">
                      {eligibility.match_breakdown.map((b, i) => (
                        <div key={i} className="flex items-center justify-between gap-2">
                          <span className="text-slate-600">
                            <strong>{b.criterion}:</strong> {b.note}
                          </span>
                          <span className="shrink-0 font-semibold text-blue-700">
                            {b.points_earned}/{b.max_points}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-[11px] text-slate-400">
                      {eligibility.verified_rules_note}
                    </p>
                  </div>

                  {/* Interactive "What-If" Opportunity Simulator */}
                  <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 font-bold text-amber-950">
                        <SlidersHorizontal className="h-4 w-4 text-amber-700" />
                        “What-If” Path Simulator (Live Preview)
                      </p>
                      {(() => {
                        const rules = opp.eligibility_rules || {};
                        const minPct = Number(rules.min_percentage || 0);
                        const reqSkills = rules.required_skills || [];
                        const eduOk =
                          !rules.education_levels?.length ||
                          (student?.education_level &&
                            rules.education_levels.includes(student.education_level));
                        const pctOk = minPct === 0 || simPct >= minPct;
                        const skillMatch =
                          reqSkills.length === 0 ||
                          simSkills.some((s) =>
                            reqSkills.map((r) => r.toLowerCase()).includes(s.toLowerCase())
                          );
                        const simScore =
                          (eduOk ? 35 : 0) +
                          (pctOk ? 30 : 0) +
                          15 +
                          (skillMatch ? 20 : 8);
                        const simStatus =
                          eduOk && pctOk ? 'Eligible' : 'Not eligible';
                        return (
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-bold ${
                              simStatus === 'Eligible'
                                ? 'bg-teal-900 text-[#FDFBF7]'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            Simulated: {simStatus} ({simScore}%)
                          </span>
                        );
                      })()}
                    </div>
                    <p className="mt-1 text-[11px] text-amber-900">
                      Test how improving your marks or learning a skill changes your eligibility:
                    </p>

                    <div className="mt-3 space-y-3">
                      <div>
                        <div className="flex justify-between font-semibold text-zinc-800">
                          <span>Simulated Academic Percentage</span>
                          <span>{simPct}%</span>
                        </div>
                        <input
                          type="range"
                          min="35"
                          max="100"
                          step="1"
                          value={simPct}
                          onChange={(e) => setSimPct(Number(e.target.value))}
                          className="mt-1 w-full accent-teal-800"
                        />
                      </div>

                      {(opp.eligibility_rules?.required_skills || []).length > 0 && (
                        <div>
                          <p className="mb-1.5 font-semibold text-zinc-800">
                            Toggle Skills to Unlock Higher Match:
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {opp.eligibility_rules.required_skills.map((skill) => {
                              const active = simSkills.some(
                                (s) => s.toLowerCase() === skill.toLowerCase()
                              );
                              return (
                                <button
                                  key={skill}
                                  type="button"
                                  onClick={() =>
                                    setSimSkills((prev) =>
                                      active
                                        ? prev.filter(
                                            (s) => s.toLowerCase() !== skill.toLowerCase()
                                          )
                                        : [...prev, skill]
                                    )
                                  }
                                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                                    active
                                      ? 'bg-teal-900 text-[#FDFBF7]'
                                      : 'border border-amber-300 bg-white text-zinc-700'
                                  }`}
                                >
                                  {active ? '✓ ' : '+ '}
                                  {skill}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Scam & Fake-Portal Shield */}
            <div className="rounded-xl border border-stone-200 bg-[#F7F4ED] p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-bold text-teal-900">
                  <ShieldAlert className="h-4 w-4 text-amber-600" />
                  Scam &amp; Fake-Portal Shield
                </span>
                <span className="rounded-full bg-teal-900/10 px-2.5 py-0.5 text-[11px] font-semibold text-teal-900">
                  Zero Application Fee • Verified Source
                </span>
              </div>
              <p className="mt-1 text-[11px] text-zinc-600">
                Legitimate student scholarships &amp; fellowships never ask for UPI transfers, OTPs, or “registration fees.” Always verify the official link above.
              </p>
            </div>

            {/* Required Documents & Steps */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
                  <FileText className="h-4 w-4 text-blue-600" />
                  Required Documents (Specific to this Opportunity)
                </h4>
                <ul className="mt-2.5 list-disc space-y-1 pl-4 text-xs text-slate-700">
                  {opp.required_documents.map((doc) => (
                    <li key={doc}>{doc}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                  Application Steps
                </h4>
                <ol className="mt-2.5 list-decimal space-y-1 pl-4 text-xs text-slate-700">
                  {opp.application_steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleSave}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                    opp.is_saved
                      ? 'border-blue-300 bg-blue-50 text-blue-700'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  {opp.is_saved ? 'Saved' : 'Save'}
                </button>

                <select
                  value={appStatus}
                  onChange={(e) => handleStatusUpdate(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                >
                  {APP_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      Status: {s}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1">
                  <input
                    type="date"
                    value={remindDate}
                    onChange={(e) => setRemindDate(e.target.value)}
                    className="rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <button
                    onClick={handleSetReminder}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <CalendarClock className="h-3.5 w-3.5" />
                    Remind
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => onAskBuddy(opp.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-300"
                >
                  <Bot className="h-4 w-4" />
                  Ask OpenDoor Buddy
                </button>

                <a
                  href={opp.application_link}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => {
                    if (student && appStatus !== 'Applied') {
                      setAppStatus('Applied');
                      api.updateApplication({ opportunity_id: opp.id, status: 'Applied' }).catch(() => {});
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-900 px-4 py-2 text-xs font-semibold text-[#FDFBF7] hover:bg-teal-950"
                >
                  Apply &amp; Open Link
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
