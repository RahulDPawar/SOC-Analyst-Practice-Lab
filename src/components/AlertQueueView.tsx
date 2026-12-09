import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Search,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import { getRankForXp } from '../data/career';
import { AnalystProgress, LabPillar, Scenario, Severity } from '../types/soc';

interface AlertQueueViewProps {
  scenarios: Scenario[];
  progress: AnalystProgress;
  onSelectScenario: (scenarioId: string) => void;
  onOpenCareer: () => void;
  onOpenConceptLab: () => void;
}

const PILLAR_ORDER: LabPillar[] = [
  'Core Domains',
  'Common Threats & Attacks',
  'Defense, Governance & Trends',
];

export const AlertQueueView: React.FC<AlertQueueViewProps> = ({
  scenarios,
  progress,
  onSelectScenario,
  onOpenCareer,
  onOpenConceptLab,
}) => {
  const [pillarFilter, setPillarFilter] = useState<'all' | LabPillar | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bannerError, setBannerError] = useState(false);

  const completedList = Object.values(progress.completedScenarios);
  const solvedCount = completedList.length;
  const averageScore =
    solvedCount > 0
      ? Math.round(
          completedList.reduce((acc, item) => acc + item.totalScore, 0) / solvedCount
        )
      : 0;

  const rankInfo = getRankForXp(progress.totalXp);

  const filteredScenarios = useMemo(() => {
    return scenarios.filter((s) => {
      if (pillarFilter === 'completed') {
        if (!progress.completedScenarios[s.id]) return false;
      } else if (pillarFilter !== 'all' && s.pillar !== pillarFilter) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          s.title.toLowerCase().includes(q) ||
          s.incidentCode.toLowerCase().includes(q) ||
          s.domain.toLowerCase().includes(q) ||
          s.pillar.toLowerCase().includes(q) ||
          s.briefSummary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [scenarios, pillarFilter, searchQuery, progress.completedScenarios]);

  const groupedPillars = useMemo(() => {
    return PILLAR_ORDER.map((pillar) => ({
      pillar,
      items: filteredScenarios.filter((s) => s.pillar === pillar),
    })).filter((g) => g.items.length > 0);
  }, [filteredScenarios]);

  const severityMeta = (sev: Severity) => {
    switch (sev) {
      case 'Critical':
        return {
          textClass: 'text-rose-400',
          icon: <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />,
        };
      case 'High':
        return {
          textClass: 'text-amber-400',
          icon: <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />,
        };
      default:
        return {
          textClass: 'text-sky-400',
          icon: <Cpu className="h-4 w-4 text-sky-400 shrink-0" />,
        };
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-8 space-y-8">
      {/* Hero Briefing Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-sky-400">
              Hands-On Cybersecurity &amp; SOC Operations Curriculum
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-50 text-balance">
              Master all 11 cybersecurity domains through live hands-on labs
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Practice across Core Domains, Common Threats &amp; Attacks, and Defense, Governance
              &amp; Trends—audit cloud firewalls, patch code, harden OT/SCADA, stop ransomware and
              DDoS, map ISO 27001/NIST controls, and deploy AI &amp; Post-Quantum safeguards.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onSelectScenario(progress.activeScenarioId || scenarios[0].id)}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Launch Active Lab</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenConceptLab}
              className="inline-flex items-center gap-2 rounded-lg border border-sky-500/40 bg-sky-950/30 px-4 py-2.5 text-sm font-medium text-sky-300 hover:bg-sky-950/60 transition-colors whitespace-nowrap shrink-0"
            >
              <FlaskConical className="h-4 w-4 shrink-0" />
              <span>Concept Playground</span>
            </button>
            <button
              type="button"
              onClick={onOpenCareer}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Career Progression</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative overflow-hidden rounded-xl border border-slate-800 bg-[#111827] min-h-[240px]">
          {!bannerError ? (
            <img
              src="/src/assets/images/soc_operations_banner_1796789115243.jpg"
              alt="Enterprise Security Operations Center workstation floor"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-center">
              <Shield className="h-10 w-10 text-sky-400 mb-3" />
              <p className="font-display text-sm font-semibold text-slate-200">
                Vanguard Security Operations Center
              </p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120]/90 via-[#0B1120]/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs text-slate-300">Current Analyst Rank</p>
              <p className="font-display text-base font-semibold text-white">
                {rankInfo.current.title}
              </p>
            </div>
            <div className="text-right tabular-nums">
              <p className="text-xs text-slate-300">Promotion Progress</p>
              <p className="font-mono text-sm font-semibold text-sky-400">
                {rankInfo.next
                  ? `${progress.totalXp} / ${rankInfo.next.minXp} XP`
                  : `${progress.totalXp} XP · Max Rank`}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800 bg-[#111827] px-5 py-4">
          <p className="text-xs text-slate-400">Hands-On Labs Solved</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-50 tabular-nums">
            {solvedCount} / {scenarios.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#111827] px-5 py-4">
          <p className="text-xs text-slate-400">Average Lab Accuracy</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-50 tabular-nums">
            {solvedCount > 0 ? `${averageScore}%` : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#111827] px-5 py-4">
          <p className="text-xs text-slate-400">Career Experience</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-sky-400 tabular-nums">
            {progress.totalXp} XP
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#111827] px-5 py-4">
          <p className="text-xs text-slate-400">Current Role</p>
          <p className="mt-1 font-display text-lg font-semibold text-slate-50 truncate">
            {rankInfo.current.title}
          </p>
        </div>
      </section>

      {/* Labs Filter & Catalog */}
      <section className="space-y-6">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-50">
              Hands-On Security Lab Curriculum
            </h2>
            <p className="text-sm text-slate-400">
              Each lab provides interactive system/policy configs, threat intel, a live host terminal, SIEM telemetry, and guided scoring.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search labs (Cloud, IoT, DDoS, PQC)..."
                aria-label="Filter hands-on labs"
                className="w-64 rounded-lg border border-slate-800 bg-[#111827] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#111827] p-1">
              {(
                [
                  { key: 'all', label: 'All (11)' },
                  { key: 'Core Domains', label: 'Core Domains' },
                  { key: 'Common Threats & Attacks', label: 'Common Threats' },
                  { key: 'Defense, Governance & Trends', label: 'Defense & Trends' },
                  { key: 'completed', label: 'Solved' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setPillarFilter(tab.key)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    pillarFilter === tab.key
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {groupedPillars.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-10 text-center">
            <p className="text-sm font-medium text-slate-300">
              No labs match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setPillarFilter('all');
                setSearchQuery('');
              }}
              className="mt-3 rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {groupedPillars.map((group) => (
              <div key={group.pillar} className="space-y-3">
                <h3 className="font-display text-base font-semibold text-slate-200">
                  {group.pillar}
                </h3>

                <div className="divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
                  {group.items.map((scenario) => {
                    const attempt = progress.completedScenarios[scenario.id];
                    const sev = severityMeta(scenario.severity);

                    return (
                      <div
                        key={scenario.id}
                        className="p-5 sm:p-6 hover:bg-slate-900/50 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                      >
                        <div className="space-y-2 max-w-3xl">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                            <span className="font-mono font-semibold text-slate-200">
                              {scenario.incidentCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-sky-400 font-medium">{scenario.domain}</span>
                            <span aria-hidden="true">·</span>
                            <span>{scenario.roleTitle}</span>
                            <span aria-hidden="true">·</span>
                            <span className={`inline-flex items-center gap-1 font-medium ${sev.textClass}`}>
                              {sev.icon}
                              {scenario.severity}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{scenario.maxXp} XP</span>
                          </div>

                          <h4 className="font-display text-base sm:text-lg font-semibold text-slate-50">
                            {scenario.title}
                          </h4>

                          <p className="text-sm text-slate-300 leading-relaxed">
                            {scenario.briefSummary}
                          </p>

                          <div className="pt-1 text-xs text-slate-400 font-mono truncate">
                            Target Environment: <span className="text-slate-300">{scenario.endpoint.hostname}</span> —{' '}
                            {scenario.alertSource}
                          </div>
                        </div>

                        <div className="flex sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3 shrink-0">
                          {attempt ? (
                            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400 tabular-nums">
                              <CheckCircle2 className="h-4 w-4 shrink-0" />
                              <span>
                                Solved · {attempt.totalScore}/100 ({attempt.grade})
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">
                              {scenario.playbookSteps.length} guided steps
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => onSelectScenario(scenario.id)}
                            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              attempt
                                ? 'border border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800'
                                : 'bg-sky-600 text-white hover:bg-sky-500'
                            }`}
                          >
                            <span>{attempt ? 'Replay Lab' : 'Start Lab'}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
