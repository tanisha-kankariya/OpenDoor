import React, { useEffect, useState } from 'react';
import { FileCheck2, Plus, Loader2, CheckCircle2, Circle } from 'lucide-react';
import { api } from '../api';

export default function DocumentChecklist() {
  const [documents, setDocuments] = useState([]);
  const [newDocName, setNewDocName] = useState('');
  const [newDocCat, setNewDocCat] = useState('Opportunity-Specific');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getDocuments()
      .then((res) => setDocuments(res.documents || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (doc) => {
    const nextState = !doc.is_prepared;
    setDocuments((prev) =>
      prev.map((d) =>
        d.document_name === doc.document_name ? { ...d, is_prepared: nextState } : d
      )
    );
    try {
      await api.toggleDocument({
        document_name: doc.document_name,
        category: doc.category,
        is_prepared: nextState,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddCustom = async (e) => {
    e.preventDefault();
    if (!newDocName.trim()) return;
    try {
      const res = await api.toggleDocument({
        document_name: newDocName.trim(),
        category: newDocCat,
        is_prepared: false,
      });
      setDocuments((prev) => [...prev, res.document]);
      setNewDocName('');
    } catch (err) {
      setError(err.message);
    }
  };

  const preparedCount = documents.filter((d) => d.is_prepared).length;
  const pct = documents.length ? Math.round((preparedCount / documents.length) * 100) : 0;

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
          <h1 className="flex items-center gap-2 text-2xl font-bold text-zinc-900">
            <FileCheck2 className="h-6 w-6 text-teal-800" />
            Reusable Document Checklist
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Keep core documents ready once. Note: Not every opportunity requires every document—always check the specific opportunity’s list.
          </p>
        </div>
        <div className="text-left sm:text-right">
          <span className="text-xs font-semibold text-zinc-500">Prepared</span>
          <p className="text-2xl font-bold text-teal-800">
            {preparedCount}/{documents.length} ({pct}%)
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* Checklist */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="divide-y divide-slate-100">
          {documents.map((doc) => (
            <button
              key={doc.document_name}
              onClick={() => handleToggle(doc)}
              className="flex w-full items-center justify-between py-3.5 text-left transition hover:bg-slate-50 px-2 rounded-lg"
            >
              <div className="flex items-center gap-3">
                {doc.is_prepared ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-300 shrink-0" />
                )}
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      doc.is_prepared ? 'text-slate-500 line-through' : 'text-slate-900'
                    }`}
                  >
                    {doc.document_name}
                  </p>
                  <p className="text-xs text-slate-400">{doc.category}</p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  doc.is_prepared
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {doc.is_prepared ? 'Prepared' : 'Pending'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Add Opportunity-Specific Document */}
      <form
        onSubmit={handleAddCustom}
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row"
      >
        <input
          type="text"
          value={newDocName}
          onChange={(e) => setNewDocName(e.target.value)}
          placeholder="Add opportunity-specific document (e.g., 2-page Project Proposal)"
          className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
        <select
          value={newDocCat}
          onChange={(e) => setNewDocCat(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="Opportunity-Specific">Opportunity-Specific</option>
          <option value="Academic">Academic</option>
          <option value="Financial">Financial</option>
          <option value="Identity">Identity</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-900 px-4 py-2 text-sm font-semibold text-[#FDFBF7] hover:bg-teal-950"
        >
          <Plus className="h-4 w-4" />
          Add Document
        </button>
      </form>
    </div>
  );
}
