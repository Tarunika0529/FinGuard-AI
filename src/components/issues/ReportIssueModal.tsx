import { useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, LoaderCircle, Send, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { extractApiError } from '../../services/api/client';
import { ISSUE_PROBLEMS, submitIssueReport } from '../../services/api/issueApi';
import type { IssueProblem, IssueReport } from '../../types';

interface ReportIssueModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted?: (report: IssueReport) => void;
}

export const ReportIssueModal = ({ open, onClose, onSubmitted }: ReportIssueModalProps) => {
  const { user } = useAuth();
  const [selectedProblem, setSelectedProblem] = useState<IssueProblem>('Unable to Login');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [createdReport, setCreatedReport] = useState<IssueReport | null>(null);

  if (!open) return null;

  const resetAndClose = () => {
    if (submitting) return;
    setValidationError('');
    setSubmitError('');
    setCreatedReport(null);
    setDescription('');
    setSelectedProblem('Unable to Login');
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setValidationError('');
    setSubmitError('');

    const trimmedDesc = description.trim();
    if (selectedProblem === 'Other' && !trimmedDesc) {
      setValidationError('Please describe the problem when "Other" is selected.');
      return;
    }

    setSubmitting(true);
    try {
      const report = await submitIssueReport({
        problem: selectedProblem,
        description: trimmedDesc,
      });
      setCreatedReport(report);
      setDescription('');
      onSubmitted?.(report);
    } catch (err) {
      setSubmitError(extractApiError(err, 'Failed to submit issue report. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-issue-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-cyan-500/30 bg-[#071126] p-6 text-slate-100 shadow-2xl shadow-cyan-950/40">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-400">
              Platform Support
            </div>
            <h2 id="report-issue-title" className="mt-1 flex items-center gap-2 text-xl font-semibold text-white">
              <AlertTriangle className="h-5 w-5 text-cyan-400" />
              Report an Issue
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            disabled={submitting}
            className="rounded-lg border border-slate-800 p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5 text-xs">
          <div>
            <span className="text-slate-400">Analyst:</span>{' '}
            <span className="font-medium text-white">{user?.name}</span>{' '}
            <span className="text-slate-400">({user?.email})</span>
          </div>
          <div className="rounded-full border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-0.5 font-medium text-cyan-300">
            {user?.organization_name || user?.organization_id}
          </div>
        </div>

        {createdReport ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-sm text-emerald-100">
              <div className="flex items-center gap-2 text-base font-semibold text-emerald-300">
                <CheckCircle2 className="h-5 w-5" />
                Issue report submitted successfully
              </div>
              <p className="mt-2 text-emerald-100/85">
                Report <span className="font-mono font-semibold text-white">{createdReport.report_id}</span> for{' '}
                <span className="font-medium">{createdReport.problem}</span> has been sent to the platform administrator.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3">
              <Link
                to="/my-reports"
                onClick={resetAndClose}
                className="rounded-xl border border-cyan-500/35 bg-cyan-500/15 px-4 py-2 text-sm font-medium text-cyan-200 hover:bg-cyan-500/25"
              >
                View My Reports
              </Link>
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
            <div>
              <label className="block text-sm font-medium text-slate-200">
                A. Select Problem
              </label>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {ISSUE_PROBLEMS.map((problem) => {
                  const active = selectedProblem === problem;
                  return (
                    <button
                      key={problem}
                      type="button"
                      onClick={() => {
                        setSelectedProblem(problem);
                        setValidationError('');
                        setSubmitError('');
                      }}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${
                        active
                          ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-400/40'
                          : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      {problem}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="issue-description" className="text-sm font-medium text-slate-200">
                  B. Describe the Problem
                </label>
                <span className="text-xs text-slate-400">
                  {selectedProblem === 'Other' ? 'Required for Other' : 'Optional'}
                </span>
              </div>
              <textarea
                id="issue-description"
                rows={4}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setValidationError('');
                  setSubmitError('');
                }}
                placeholder={
                  selectedProblem === 'Other'
                    ? 'Please explain the issue you encountered...'
                    : 'Add any helpful context, transaction ID, or steps to reproduce (optional)...'
                }
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
              />
              {validationError && (
                <p className="mt-1.5 text-xs text-red-400" role="alert">
                  {validationError}
                </p>
              )}
            </div>

            {submitError && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200" role="alert">
                {submitError}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={resetAndClose}
                disabled={submitting}
                className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Report
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
};
