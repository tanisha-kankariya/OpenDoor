import React, { useEffect, useRef, useState } from 'react';
import {
  FileCheck2,
  Plus,
  Loader2,
  CheckCircle2,
  Circle,
  Upload,
  FileText,
  Download,
  ShieldCheck,
  AlertTriangle,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../api';

const DEFAULT_DOC_NAMES = new Set([
  'Academic marksheets',
  'Income certificate',
  'Identity proof',
  'Bank details',
  'Bonafide certificate',
  'Updated Resume / CV',
]);

function parseFileMeta(notes) {
  if (!notes) return null;
  try {
    const parsed = JSON.parse(notes);
    if (parsed && parsed.stored_name) return parsed;
  } catch {
    return null;
  }
  return null;
}

export default function DocumentChecklist() {
  const [documents, setDocuments] = useState([]);
  const [newDocName, setNewDocName] = useState('');
  const [newDocCat, setNewDocCat] = useState('Opportunity-Specific');
  const [newDocFile, setNewDocFile] = useState(null);
  const [uploadingDoc, setUploadingDoc] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const newFileInputRef = useRef(null);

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
        notes: doc.notes || '',
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUploadForDoc = async (docName, category, file) => {
    if (!file) return;
    setError('');
    setFeedback('');
    setUploadingDoc(docName);
    try {
      const formData = new FormData();
      formData.append('document_name', docName);
      formData.append('category', category || 'General');
      formData.append('file', file);

      const res = await api.uploadDocument(formData);
      setDocuments((prev) => {
        const exists = prev.some((d) => d.document_name === res.document.document_name);
        if (exists) {
          return prev.map((d) =>
            d.document_name === res.document.document_name ? res.document : d
          );
        }
        return [...prev, res.document];
      });
      const statusText = res.verification?.verification_status
        ? ` (${res.verification.verification_status}: ${res.verification.verification_note})`
        : '';
      setFeedback(`Uploaded "${res.uploaded_file}" for ${docName}${statusText}`);
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploadingDoc('');
    }
  };

  const handleAddCustom = async (e) => {
    e.preventDefault();
    const trimmed = newDocName.trim();
    if (!trimmed) return;
    setError('');
    setFeedback('');

    if (newDocFile) {
      await handleUploadForDoc(trimmed, newDocCat, newDocFile);
      setNewDocName('');
      setNewDocFile(null);
      if (newFileInputRef.current) newFileInputRef.current.value = '';
      return;
    }

    try {
      const res = await api.toggleDocument({
        document_name: trimmed,
        category: newDocCat,
        is_prepared: false,
      });
      setDocuments((prev) => [...prev, res.document]);
      setNewDocName('');
      setFeedback(`Added "${trimmed}" to your checklist.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDownload = async (meta) => {
    try {
      await api.downloadDocument(meta.stored_name, meta.file_name);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteFile = async (docName) => {
    setError('');
    setFeedback('');
    try {
      const res = await api.deleteDocumentFile(docName);
      setDocuments((prev) =>
        prev.map((d) => (d.document_name === docName ? res.document : d))
      );
      setFeedback(`Deleted uploaded file for "${docName}".`);
    } catch (err) {
      setError(err.message || 'Failed to delete file.');
    }
  };

  const handleRemoveCustomDoc = async (docName) => {
    setError('');
    setFeedback('');
    try {
      await api.deleteDocument(docName);
      setDocuments((prev) => prev.filter((d) => d.document_name !== docName));
      setFeedback(`Removed "${docName}" from your checklist.`);
    } catch (err) {
      setError(err.message || 'Failed to remove document.');
    }
  };

  const preparedCount = documents.filter((d) => d.is_prepared).length;
  const uploadedCount = documents.filter((d) => parseFileMeta(d.notes) !== null).length;
  const pct = documents.length ? Math.round((preparedCount / documents.length) * 100) : 0;

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-teal-800" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-zinc-900">
            <FileCheck2 className="h-6 w-6 text-teal-800" />
            Reusable Document Checklist
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Upload your documents from your device once (PDF, JPG, PNG, DOC up to 5 MB) or check them off as prepared.
          </p>
        </div>
        <div className="flex gap-6 text-left sm:text-right">
          <div>
            <span className="text-xs font-semibold text-zinc-500">Files Uploaded</span>
            <p className="text-2xl font-bold text-amber-700">{uploadedCount}</p>
          </div>
          <div>
            <span className="text-xs font-semibold text-zinc-500">Marked Prepared</span>
            <p className="text-2xl font-bold text-teal-800">
              {preparedCount}/{documents.length} ({pct}%)
            </p>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-xs font-semibold text-teal-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* Checklist */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="divide-y divide-stone-100">
          {documents.map((doc) => {
            const fileMeta = parseFileMeta(doc.notes);
            const isUploading = uploadingDoc === doc.document_name;

            return (
              <div
                key={doc.document_name}
                className="flex flex-col justify-between gap-3 rounded-lg px-2 py-3.5 transition hover:bg-stone-50/70 sm:flex-row sm:items-center"
              >
                <button
                  type="button"
                  onClick={() => handleToggle(doc)}
                  className="flex items-center gap-3 text-left"
                >
                  {doc.is_prepared ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-700" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-stone-300" />
                  )}
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        doc.is_prepared ? 'text-zinc-500 line-through' : 'text-zinc-900'
                      }`}
                    >
                      {doc.document_name}
                    </p>
                    <p className="text-xs text-zinc-400">{doc.category}</p>
                  </div>
                </button>

                <div className="flex flex-wrap items-center gap-2 pl-8 sm:pl-0">
                  {fileMeta && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDownload(fileMeta)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-900 hover:bg-teal-100"
                        title="Download uploaded file"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span className="max-w-[130px] truncate">{fileMeta.file_name}</span>
                        <Download className="h-3 w-3" />
                      </button>

                      {fileMeta.verification_status && (
                        <span
                          title={fileMeta.verification_note || ''}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            fileMeta.verification_status === 'Verified'
                              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                              : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                          }`}
                        >
                          {fileMeta.verification_status === 'Verified' ? (
                            <ShieldCheck className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <AlertTriangle className="h-3 w-3 text-amber-600" />
                          )}
                          {fileMeta.verification_status}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteFile(doc.document_name)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        title="Delete uploaded file"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </>
                  )}

                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-stone-100">
                    {isUploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-800" />
                    ) : (
                      <Upload className="h-3.5 w-3.5 text-teal-800" />
                    )}
                    {isUploading ? 'Uploading...' : fileMeta ? 'Replace File' : 'Upload File'}
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                      className="hidden"
                      disabled={isUploading}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadForDoc(doc.document_name, doc.category, f);
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      doc.is_prepared
                        ? 'bg-teal-50 text-teal-800'
                        : 'bg-stone-100 text-zinc-600'
                    }`}
                  >
                    {doc.is_prepared ? 'Prepared' : 'Pending'}
                  </span>

                  {!DEFAULT_DOC_NAMES.has(doc.document_name) && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomDoc(doc.document_name)}
                      className="rounded-lg p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Remove custom document"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Opportunity-Specific Document with Optional File Upload */}
      <form
        onSubmit={handleAddCustom}
        className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5"
      >
        <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">
          Add &amp; Upload New Document
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            required
            value={newDocName}
            onChange={(e) => setNewDocName(e.target.value)}
            placeholder="Enter document name (e.g., 2-page Project Proposal)"
            className="flex-1 rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-teal-700 focus:outline-none"
          />
          <select
            value={newDocCat}
            onChange={(e) => setNewDocCat(e.target.value)}
            className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
          >
            <option value="Opportunity-Specific">Opportunity-Specific</option>
            <option value="Academic">Academic</option>
            <option value="Financial">Financial</option>
            <option value="Identity">Identity</option>
          </select>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-stone-300 bg-[#F7F4ED] px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:border-teal-700">
            <Upload className="h-4 w-4 text-teal-800" />
            {newDocFile ? `Selected: ${newDocFile.name}` : 'Choose file from device (optional)'}
            <input
              ref={newFileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
              className="hidden"
              onChange={(e) => setNewDocFile(e.target.files?.[0] || null)}
            />
          </label>

          <button
            type="submit"
            disabled={!!uploadingDoc}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-900 px-4 py-2 text-sm font-semibold text-[#FDFBF7] hover:bg-teal-950 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {newDocFile ? 'Add & Upload' : 'Add Document'}
          </button>
        </div>
      </form>
    </div>
  );
}
