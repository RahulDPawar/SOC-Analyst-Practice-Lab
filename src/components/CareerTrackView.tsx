import React, { useState } from 'react';
import { Award, CheckCircle2, Lock, RotateCcw, Shield, UserCheck } from 'lucide-react';
import { CAREER_RANKS, getRankForXp } from '../data/career';
import { AnalystProgress, Scenario, SkillDomain } from '../types/soc';

interface CareerTrackViewProps {
  scenarios: Scenario[];
  progress: AnalystProgress;
  onUpdateAnalystName: (name: string) => void;
  onResetProgress: () => void;
  onSelectScenario: (scenarioId: string) => void;
}

const ALL_DOMAINS: SkillDomain[] = [
  'Network & Cloud Security',
  'Application & Endpoint Security',
  'Data & Identity Security',
  'IoT & Critical Infrastructure',
  'Malware & Ransomware',
  'Phishing & Social Engineering',
  'DDoS & Supply Chain Attacks',
  'Zero-Day Exploits & Insider Threats',
  'Detection & Response',
  'Risk & Compliance',
  'AI & Quantum Readiness',
];

export const CareerTrackView: React.FC<CareerTrackViewProps> = ({
  scenarios,
  progress,
  onUpdateAnalystName,
  onResetProgress,
  onSelectScenario,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(progress.analystName);
  const [confirmReset, setConfirmReset] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const rankInfo = getRankForXp(progress.totalXp);
  const completedEntries = Object.values(progress.completedScenarios);

  const domainScores = ALL_DOMAINS.map((domain) => {
    const domainScenarios = scenarios.filter((s) => s.domain === domain);
    const solvedInDomain = domainScenarios
      .map((s) => progress.completedScenarios[s.id])
      .filter(Boolean);

    const avg =
      solvedInDomain.length > 0
        ? Math.round(
            solvedInDomain.reduce((acc, r) => acc + r.totalScore, 0) / solvedInDomain.length
          )
        : 0;

    return {
      domain,
      solvedCount: solvedInDomain.length,
      totalCount: domainScenarios.length,
      avgScore: avg,
    };
  });

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (draftName.trim()) {
      onUpdateAnalystName(draftName.trim());
    }
    setEditingName(false);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-8 space-y-8">
      {/* Analyst Identity & Rank Progress */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-6 flex flex-col justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="h-20 w-20 rounded-xl overflow-hidden border border-slate-700 bg-slate-900 shrink-0">
              {!avatarError ? (
                <img
                  src="/src/assets/images/analyst_avatar_1796789115055.jpg"
                  alt="Cybersecurity Analyst profile portrait"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center">
                  <Shield className="h-8 w-8 text-sky-400" />
                </div>
              )}
            </div>

            <div className="space-y-1.5 min-w-0 flex-1">
              {!editingName ? (
                <div className="flex items-center justify-between gap-2">
                  <h1 className="font-display text-xl font-bold text-slate-50 truncate">
                    {progress.analystName}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(progress.analystName);
                      setEditingName(true);
                    }}
                    className="text-xs font-medium text-sky-400 hover:text-sky-300 shrink-0"
                  >
                    Edit Name
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSaveName} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    aria-label="Analyst display name"
                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-2.5 py-1 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500"
                  >
                    Save
                  </button>
                </form>
              )}

              <p className="text-sm font-medium text-sky-400">{rankInfo.current.title}</p>
              <p className="text-xs text-slate-400 leading-relaxed">
                {rankInfo.current.responsibilities}
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="text-slate-400">
                {rankInfo.next ? `Next Role: ${rankInfo.next.title}` : 'Executive Role Unlocked'}
              </span>
              <span className="font-mono font-semibold text-slate-100">
                {progress.totalXp} XP {rankInfo.next ? `/ ${rankInfo.next.minXp} XP` : ''}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-sky-500 transition-all duration-300"
                style={{ width: `${rankInfo.progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* 11-Domain Mastery Breakdown */}
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-50">
                Competency Breakdown Across All 11 Domains
              </h2>
              <p className="text-xs text-slate-400">
                Complete every hands-on lab with high accuracy to reach the CISO &amp; Principal Strategist rank.
              </p>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Progress</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 pt-1">
            {domainScores.map((d) => (
              <div key={d.domain} className="space-y-1">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="font-medium text-slate-200 truncate pr-2">{d.domain}</span>
                  <span className="font-mono text-slate-400 shrink-0">
                    {d.solvedCount > 0 ? `${d.avgScore}%` : '—'}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${d.avgScore}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Career Progression Ladder */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-slate-50">
          Cybersecurity Career Ladder (Tier 1 to CISO Track)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {CAREER_RANKS.map((rank) => {
            const unlocked = progress.totalXp >= rank.minXp;
            const isCurrent = rankInfo.current.level === rank.level;

            return (
              <div
                key={rank.level}
                className={`rounded-xl border p-4 space-y-2.5 ${
                  isCurrent
                    ? 'border-sky-500 bg-sky-950/20'
                    : unlocked
                    ? 'border-slate-700 bg-[#111827]'
                    : 'border-slate-800/80 bg-[#0D1424] opacity-80'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                  <span className="font-mono font-semibold text-sky-400">
                    {rank.minXp} XP
                  </span>
                  {unlocked ? (
                    <UserCheck className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Lock className="h-4 w-4 text-slate-500" />
                  )}
                </div>
                <h3 className="font-display text-sm font-semibold text-slate-50">
                  {rank.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {rank.responsibilities}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Completed Lab Scorecards */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-slate-50">
          Lab Score History
        </h2>

        {completedEntries.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-8 text-center space-y-3">
            <Award className="h-8 w-8 text-slate-500 mx-auto" />
            <p className="text-sm text-slate-300">
              No labs completed yet. Start with LAB-01 (Network &amp; Cloud Security) to earn your first scorecard.
            </p>
            <button
              type="button"
              onClick={() => onSelectScenario(scenarios[0].id)}
              className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-colors"
            >
              Launch First Lab
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#111827]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Lab</th>
                  <th className="px-5 py-3.5 font-medium">Domain</th>
                  <th className="px-5 py-3.5 font-medium text-right">Score</th>
                  <th className="px-5 py-3.5 font-medium text-right">Grade</th>
                  <th className="px-5 py-3.5 font-medium text-right">XP</th>
                  <th className="px-5 py-3.5 font-medium text-right">Hints</th>
                  <th className="px-5 py-3.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 tabular-nums">
                {scenarios.map((s) => {
                  const res = progress.completedScenarios[s.id];
                  if (!res) return null;
                  return (
                    <tr key={s.id} className="hover:bg-slate-900/40">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                          <span className="font-mono font-semibold text-slate-200">
                            {s.incidentCode}
                          </span>
                          <span className="text-slate-300 truncate max-w-xs">{s.title}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-400">{s.domain}</td>
                      <td className="px-5 py-3.5 text-right font-mono font-semibold text-slate-100">
                        {res.totalScore}/100
                      </td>
                      <td className="px-5 py-3.5 text-right font-display font-bold text-sky-400">
                        {res.grade}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-emerald-400">
                        +{res.xpEarned}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-slate-400">
                        {res.hintsUsed}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectScenario(s.id)}
                          className="text-xs font-medium text-sky-400 hover:text-sky-300"
                        >
                          Replay
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
