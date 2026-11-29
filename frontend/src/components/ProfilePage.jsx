import React, { useEffect, useState } from 'react';
import { Save, Loader2, CheckCircle2 } from 'lucide-react';
import { api } from '../api';

const EDUCATION_LEVELS = [
  'High School',
  'Diploma',
  'Undergraduate',
  'Postgraduate',
];

const INCOME_BRACKETS = [
  'Prefer not to say',
  'Below 2.5 LPA',
  '2.5 - 5 LPA',
  '5 - 8 LPA',
  'Above 8 LPA',
];

export default function ProfilePage({ onProfileUpdated }) {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    education_level: '',
    college_university: '',
    course_branch: '',
    academic_percentage: '',
    state: '',
    city: '',
    skills_text: '',
    interests_text: '',
    financial_background: 'Prefer not to say',
    preferred_language: 'English',
  });
  const [completion, setCompletion] = useState({ percentage: 0, missing_fields: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getProfile()
      .then((res) => {
        const s = res.student;
        setForm({
          full_name: s.full_name || '',
          email: s.email || '',
          education_level: s.education_level || '',
          college_university: s.college_university || '',
          course_branch: s.course_branch || '',
          academic_percentage:
            s.academic_percentage !== null && s.academic_percentage !== undefined
              ? String(s.academic_percentage)
              : '',
          state: s.state || '',
          city: s.city || '',
          skills_text: (s.skills || []).join(', '),
          interests_text: (s.career_interests || []).join(', '),
          financial_background: s.financial_background || 'Prefer not to say',
          preferred_language: s.preferred_language || 'English',
        });
        setCompletion(res.completion);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const payload = {
        full_name: form.full_name,
        education_level: form.education_level,
        college_university: form.college_university,
        course_branch: form.course_branch,
        academic_percentage: form.academic_percentage
          ? parseFloat(form.academic_percentage)
          : null,
        state: form.state,
        city: form.city,
        skills: form.skills_text
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        career_interests: form.interests_text
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        financial_background: form.financial_background,
        preferred_language: form.preferred_language,
      };
      const res = await api.updateProfile(payload);
      setCompletion(res.completion);
      setMessage('Profile saved! Your match scores and eligibility checks are now updated.');
      if (onProfileUpdated) onProfileUpdated(res.student);
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const fillSampleProfile = () => {
    setForm((prev) => ({
      ...prev,
      education_level: 'Undergraduate',
      college_university: 'Government Engineering College, Bilaspur',
      course_branch: 'B.Tech Computer Science',
      academic_percentage: '78.5',
      state: 'Chhattisgarh',
      city: 'Bilaspur',
      skills_text: 'Python, React, SQL',
      interests_text: 'Software Engineering, AI, Social Impact',
      financial_background: 'Below 2.5 LPA',
    }));
    setMessage('Sample student profile filled! Click "Save Profile" to apply.');
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student Profile</h1>
          <p className="text-sm text-slate-600">
            Keep your details accurate so PathBridge can verify eligibility and calculate match scores.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={fillSampleProfile}
            className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
          >
            Fill Demo Profile
          </button>
          <div className="text-left sm:text-right">
            <span className="text-xs font-semibold text-slate-500">Completion</span>
            <p className="text-2xl font-bold text-teal-800">{completion.percentage}%</p>
          </div>
        </div>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Full Name
            </label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="Enter your full name"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-teal-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email
            </label>
            <input
              type="email"
              disabled
              value={form.email}
              placeholder="Enter your email address"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm text-slate-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Education Level
            </label>
            <select
              value={form.education_level}
              onChange={(e) => setForm({ ...form, education_level: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">Select education level</option>
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Academic Percentage (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={form.academic_percentage}
              onChange={(e) =>
                setForm({ ...form, academic_percentage: e.target.value })
              }
              placeholder="Enter your academic percentage (e.g., 78.5)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              College / University
            </label>
            <input
              type="text"
              value={form.college_university}
              onChange={(e) =>
                setForm({ ...form, college_university: e.target.value })
              }
              placeholder="Enter your college or university name"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Course &amp; Branch
            </label>
            <input
              type="text"
              value={form.course_branch}
              onChange={(e) => setForm({ ...form, course_branch: e.target.value })}
              placeholder="Enter your course and branch (e.g., B.Tech CSE)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              State
            </label>
            <input
              type="text"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              placeholder="Enter your state"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              City / Town
            </label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Enter your city or town"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Skills (comma-separated)
          </label>
          <input
            type="text"
            value={form.skills_text}
            onChange={(e) => setForm({ ...form, skills_text: e.target.value })}
            placeholder="Enter your skills separated by commas (e.g., Python, React)"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Career Interests (comma-separated)
          </label>
          <input
            type="text"
            value={form.interests_text}
            onChange={(e) => setForm({ ...form, interests_text: e.target.value })}
            placeholder="Enter your career interests separated by commas (e.g., AI, Design)"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Financial Background (Optional — used only for need-based scholarships)
            </label>
            <select
              value={form.financial_background}
              onChange={(e) =>
                setForm({ ...form, financial_background: e.target.value })
              }
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-teal-700 focus:outline-none"
            >
              <option value="">Select annual family income (optional)</option>
              {INCOME_BRACKETS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-900 px-5 py-2.5 text-sm font-semibold text-[#FDFBF7] hover:bg-teal-950 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}
