import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, ShieldCheck, XCircle } from 'lucide-react';
import { Scenario, ScenarioAttemptResult } from '../../types/soc';

interface VerdictPanelProps {
  scenario: Scenario;
  result: ScenarioAttemptResult | null;
  onSubmitVerdict: (payload: {
    classificationId: string;
    mitreId: string;
    containmentIds: string[];
  }) => void;
  onReplayCase: () => void;
  onBackToQueue: () => void;
}

export const VerdictPanel: React.FC<VerdictPanelProps> = ({
  scenario,
  result,
  onSubmitVerdict,
  onReplayCase,
  onBackToQueue,
}) => {
  const [classificationId, setClassificationId] = useState('');
  const [mitreId, setMitreId] = useState('');
  const [selectedContainments, setSelectedContainments] = useState<Set<string>>(new Set());
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  useEffect(() => {
    setClassificationId('');
    setMitreId('');
    setSelectedContainments(new Set());
    setValidationMsg(null);
  }, [scenario.id, result]);

  const toggleContainment = (id: string) => {
    setValidationMsg(null);
    setSelectedContainments((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classificationId) {
      setValidationMsg('Select an incident classification before submitting.');
      return;
    }
    if (!mitreId) {
      setValidationMsg('Select the matching MITRE ATT&CK technique before submitting.');
      return;
    }
    if (selectedContainments.size === 0) {
      setValidationMsg('Select at least one containment or remediation action before submitting.');
      return;
    }
    onSubmitVerdict({
      classificationId,
      mitreId,
      containmentIds: Array.from(selectedContainments),
    });
  };

  if (result) {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <Award className="h-4 w-4" />
                <span>Investigation Closed &amp; Scored</span>
              </div>
              <h3 className="font-display text-xl font-bold text-slate-50">
                {scenario.incidentCode} Performance Report
              </h3>
            </div>

            <div className="flex items-center gap-6 tabular-nums">
              <div>
                <p className="text-xs text-slate-400">Final Score</p>
                <p className="font-mono text-2xl font-bold text-slate-50">
                  {result.totalScore} / 100
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Grade</p>
                <p className="font-display text-2xl font-bold text-sky-400">{result.grade}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">XP Earned</p>
                <p className="font-mono text-2xl font-bold text-emerald-400">
                  +{result.xpEarned}
                </p>
              </div>
            </div>
          </div>

          {/* 4-Part Score Breakdown */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
              <p className="text-xs text-slate-400">Evidence &amp; IOCs</p>
              <p className="mt-1 font-mono text-lg font-semibold text-slate-100">
                {result.breakdown.evidenceScore} / 30
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
              <p className="text-xs text-slate-400">Endpoint Actions</p>
              <p className="mt-1 font-mono text-lg font-semibold text-slate-100">
                {result.breakdown.endpointScore} / 30
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
              <p className="text-xs text-slate-400">Verdict &amp; Containment</p>
              <p className="mt-1 font-mono text-lg font-semibold text-slate-100">
                {result.breakdown.verdictScore} / 30
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
              <p className="text-xs text-slate-400">Methodology Bonus</p>
              <p className="mt-1 font-mono text-lg font-semibold text-slate-100">
                {result.breakdown.efficiencyScore} / 10
              </p>
            </div>
          </div>

          {/* Mentor Debrief */}
          <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 space-y-2">
            <p className="text-xs font-semibold text-sky-400">Senior SOC Mentor Debrief</p>
            <p className="text-sm text-slate-200 leading-relaxed">{scenario.debriefSummary}</p>
          </div>

          {result.correctHighlights.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-emerald-400">What You Did Right</p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {result.correctHighlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.mistakes.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-amber-400">Areas to Improve</p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {result.mistakes.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onBackToQueue}
              className="rounded-lg bg-sky-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors"
            >
              Return to Alert Queue
            </button>
            <button
              type="button"
              onClick={onReplayCase}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry Investigation</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-50">
            1. Incident Classification &amp; Root Cause
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Based on your email, SIEM, and endpoint investigation, select the accurate determination.
          </p>
        </div>

        <div className="space-y-2">
          {scenario.classificationOptions.map((opt) => (
            <label
              key={opt.id}
              className={`flex items-center gap-3 rounded-lg border p-3.5 text-sm cursor-pointer transition-colors ${
                classificationId === opt.id
                  ? 'border-sky-500 bg-sky-500/10 text-slate-50'
                  : 'border-slate-800 bg-[#0B1120] text-slate-300 hover:border-slate-700'
              }`}
            >
              <input
                type="radio"
                name="classification"
                value={opt.id}
                checked={classificationId === opt.id}
                onChange={() => setClassificationId(opt.id)}
                className="accent-sky-500"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-50">
            2. MITRE ATT&amp;CK Technique Mapping
          </h3>
        </div>

        <div className="space-y-2">
          {scenario.mitreOptions.map((opt) => (
            <label
              key={opt.id}
              className={`flex items-center gap-3 rounded-lg border p-3.5 text-sm cursor-pointer transition-colors ${
                mitreId === opt.id
                  ? 'border-sky-500 bg-sky-500/10 text-slate-50'
                  : 'border-slate-800 bg-[#0B1120] text-slate-300 hover:border-slate-700'
              }`}
            >
              <input
                type="radio"
                name="mitre"
                value={opt.id}
                checked={mitreId === opt.id}
                onChange={() => setMitreId(opt.id)}
                className="accent-sky-500"
              />
              <span className="font-mono text-xs sm:text-sm">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-50">
            3. Containment &amp; Remediation Actions
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Select all appropriate actions. Avoid unnecessary outages or destructive mistakes.
          </p>
        </div>

        <div className="space-y-2.5">
          {scenario.containmentOptions.map((opt) => {
            const checked = selectedContainments.has(opt.id);
            return (
              <label
                key={opt.id}
                className={`flex items-start gap-3 rounded-lg border p-3.5 cursor-pointer transition-colors ${
                  checked
                    ? 'border-sky-500 bg-sky-500/10'
                    : 'border-slate-800 bg-[#0B1120] hover:border-slate-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleContainment(opt.id)}
                  className="mt-1 accent-sky-500"
                />
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-slate-100">{opt.label}</p>
                  <p className="text-xs text-slate-400">{opt.description}</p>
                </div>
              </label>
            );
          })}
        </div>

        {validationMsg && (
          <p className="text-xs font-medium text-amber-400">{validationMsg}</p>
        )}

        <div className="pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 transition-colors"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Submit Final Verdict &amp; Close Incident</span>
          </button>
        </div>
      </div>
    </form>
  );
};
