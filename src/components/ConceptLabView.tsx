import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Code2,
  Cpu,
  Lock,
  ShieldCheck,
  Waves,
} from 'lucide-react';

interface ConceptLabViewProps {
  onLaunchLab: (scenarioId: string) => void;
}

type SimulatorId = 'sqli' | 'ddos' | 'ai-dlp' | 'pqc';

export const ConceptLabView: React.FC<ConceptLabViewProps> = ({ onLaunchLab }) => {
  const [activeSim, setActiveSim] = useState<SimulatorId>('sqli');

  // 1. SQLi Simulator state
  const [sqliInput, setSqliInput] = useState('1 UNION SELECT username, password_hash FROM users--');
  const [sqliSafeMode, setSqliSafeMode] = useState(false);

  const sqliAnalysis = useMemo(() => {
    const trimmed = sqliInput.trim();
    const looksMalicious = /('|--|;|union\s+select|or\s+1\s*=\s*1|drop\s+table)/i.test(trimmed);

    if (sqliSafeMode) {
      return {
        sql: `SELECT id, item, total FROM orders WHERE id = $1   -- bound param: ["${trimmed}"]`,
        isBreached: false,
        statusLabel: 'Safe — Parameterized Query Neutralized Input',
        rows:
          trimmed === '1042'
            ? [{ col1: 'ORD-1042', col2: 'Cloud Firewall License ($2,400)' }]
            : [],
      };
    }

    if (looksMalicious) {
      return {
        sql: `SELECT id, item, total FROM orders WHERE id = ${trimmed}`,
        isBreached: true,
        statusLabel: 'Breached — Injected SQL Altered Query Structure',
        rows: [
          { col1: 'admin_root', col2: '$2b$12$K9xL... (Leaked Hash)' },
          { col1: 'finance_vp', col2: '$2b$12$P4vQ... (Leaked Hash)' },
          { col1: 'svc_deploy', col2: '$2b$12$R8mN... (Leaked Hash)' },
        ],
      };
    }

    return {
      sql: `SELECT id, item, total FROM orders WHERE id = ${trimmed || '0'}`,
      isBreached: false,
      statusLabel: 'Nominal Query (No SQL Metacharacters Detected)',
      rows:
        trimmed === '1042'
          ? [{ col1: 'ORD-1042', col2: 'Cloud Firewall License ($2,400)' }]
          : [],
    };
  }, [sqliInput, sqliSafeMode]);

  // 2. DDoS Simulator state
  const [attackRate, setAttackRate] = useState(280000);
  const [wafLimit, setWafLimit] = useState(15000);
  const [h2Shield, setH2Shield] = useState(false);

  const ddosMetrics = useMemo(() => {
    const normalUsers = 1200;
    const perIpBlocked = wafLimit <= 5000;
    const scrubbedRatio = (perIpBlocked ? 0.65 : 0.1) + (h2Shield ? 0.34 : 0);
    const leakedAttack = Math.round(attackRate * Math.max(0.01, 1 - scrubbedRatio));
    const userThrottled = wafLimit < 1200;
    const originLoadPct = Math.min(100, Math.round(((normalUsers + leakedAttack) / 25000) * 100));
    const healthy = originLoadPct < 60 && !userThrottled;

    return {
      leakedAttack,
      userSuccessPct: userThrottled ? Math.round((wafLimit / normalUsers) * 100) : 100,
      originLoadPct,
      healthy,
      userThrottled,
    };
  }, [attackRate, wafLimit, h2Shield]);

  // 3. AI DLP Simulator state
  const [aiPrompt, setAiPrompt] = useState(
    'Draft an executive summary for Project Orion ($420M acquisition). Contact CFO Marcus Chen (SSN 123-45-6789) and use API key sk-prod-99812aBc.'
  );
  const [dlpEnabled, setDlpEnabled] = useState(false);

  const aiDlpResult = useMemo(() => {
    const ssnRegex = /\b\d{3}-\d{2}-\d{4}\b/g;
    const keyRegex = /\bsk-[a-zA-Z0-9_-]{6,}\b/g;
    const amountRegex = /\$\d+[MBK]?\b/gi;

    const hasSensitive =
      ssnRegex.test(aiPrompt) || keyRegex.test(aiPrompt) || amountRegex.test(aiPrompt);

    const maskedText = aiPrompt
      .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN_MASKED]')
      .replace(/\bsk-[a-zA-Z0-9_-]{6,}\b/g, '[API_SECRET_BLOCKED]')
      .replace(/\$\d+[MBK]?\b/gi, '[FINANCIAL_REDACTED]');

    return {
      hasSensitive,
      maskedText,
    };
  }, [aiPrompt]);

  // 4. PQC Simulator state
  const [cipherSuite, setCipherSuite] = useState<'rsa2048' | 'ecdhe' | 'mlkem'>('rsa2048');
  const [retentionYears, setRetentionYears] = useState(10);

  const pqcStatus = useMemo(() => {
    const quantumHorizonYears = 7;
    if (cipherSuite === 'mlkem') {
      return {
        safe: true,
        headline: 'Quantum-Resistant (Harvest-Now, Decrypt-Later Mitigated)',
        detail:
          'Hybrid X25519 + ML-KEM-768 (NIST FIPS 203) protects captured traffic against both classical cryptanalysis and future fault-tolerant quantum computers.',
      };
    }
    const exposed = retentionYears >= quantumHorizonYears;
    return {
      safe: !exposed,
      headline: exposed
        ? 'At Risk — Harvest-Now, Decrypt-Later Exposure'
        : 'Short-Lived Exposure Window',
      detail: exposed
        ? `Traffic encrypted today with ${
            cipherSuite === 'rsa2048' ? 'RSA-2048' : 'ECDHE P-256'
          } and retained for ${retentionYears} years can be recorded now and broken by Shor’s algorithm once quantum decryption arrives.`
        : `Data expires in ${retentionYears} years, though migrating to ML-KEM-768 is recommended for future readiness.`,
    };
  }, [cipherSuite, retentionYears]);

  const simTabs: {
    id: SimulatorId;
    label: string;
    domain: string;
    labId: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'sqli',
      label: 'SQL Injection Sandbox',
      domain: 'Application Security',
      labId: 'lab-02',
      icon: Code2,
    },
    {
      id: 'ddos',
      label: 'DDoS Scrubbing Tuner',
      domain: 'DDoS & Edge Defense',
      labId: 'lab-07',
      icon: Waves,
    },
    {
      id: 'ai-dlp',
      label: 'Shadow AI DLP Guard',
      domain: 'AI Security',
      labId: 'lab-11',
      icon: Bot,
    },
    {
      id: 'pqc',
      label: 'Post-Quantum Simulator',
      domain: 'Quantum Readiness',
      labId: 'lab-11',
      icon: Cpu,
    },
  ];

  const currentTabMeta = simTabs.find((t) => t.id === activeSim)!;

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-sky-400">
            Interactive Security Concept Playground
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-50">
            Experiment with live security mechanics before entering the labs
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Test real attack payloads, tune DDoS mitigation sliders, mask Shadow AI leaks, and model
            post-quantum encryption lifetimes in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onLaunchLab(currentTabMeta.labId)}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 self-start"
        >
          <span>Practice in {currentTabMeta.labId.toUpperCase()}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Simulator Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {simTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeSim === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSim(tab.id)}
              className={`rounded-xl border p-4 text-left transition-colors space-y-1.5 ${
                active
                  ? 'border-sky-500 bg-sky-950/25'
                  : 'border-slate-800 bg-[#111827] hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-medium text-sky-400">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.domain}</span>
              </div>
              <p className="font-display text-sm font-semibold text-slate-50">{tab.label}</p>
            </button>
          );
        })}
      </div>

      {/* SIMULATOR 1: SQL INJECTION */}
      {activeSim === 'sqli' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold text-slate-50">
                1. Send Input &amp; Toggle Query Defense
              </h2>
              <p className="text-xs text-slate-400">
                Try injecting SQL syntax into the order ID parameter, then flip the toggle to see why
                parameterized prepared statements stop SQL injection completely.
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="sqli-input" className="text-xs font-medium text-slate-300">
                HTTP Parameter (?id=)
              </label>
              <input
                id="sqli-input"
                type="text"
                value={sqliInput}
                onChange={(e) => setSqliInput(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2.5 font-mono text-xs text-amber-300 focus:border-sky-500 focus:outline-none"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { label: 'Normal: 1042', val: '1042' },
                  { label: 'Tautology: 1 OR 1=1', val: '1 OR 1=1' },
                  {
                    label: 'UNION Dump',
                    val: '1 UNION SELECT username, password_hash FROM users--',
                  },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setSqliInput(preset.val)}
                    className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300 hover:border-sky-500"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 bg-[#0B1120] p-4">
              <div>
                <p className="text-xs font-semibold text-slate-100">Query Implementation Mode</p>
                <p className="text-xs text-slate-400">
                  {sqliSafeMode
                    ? 'Parameterized Prepared Statement ($1)'
                    : 'Vulnerable Raw String Interpolation'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSqliSafeMode((prev) => !prev)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  sqliSafeMode
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                    : 'bg-rose-600 text-white hover:bg-rose-500'
                }`}
              >
                {sqliSafeMode ? 'Safe Mode Active' : 'Switch to Parameterized'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-sm font-semibold text-slate-50">
                Database Execution Output
              </h3>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  sqliAnalysis.isBreached ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {sqliAnalysis.isBreached ? (
                  <AlertTriangle className="h-4 w-4" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                {sqliAnalysis.statusLabel}
              </span>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 font-mono text-xs text-sky-300 break-all">
              {sqliAnalysis.sql}
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B1120] overflow-hidden">
              <div className="border-b border-slate-800 px-4 py-2 text-xs font-medium text-slate-400">
                Returned Rows ({sqliAnalysis.rows.length})
              </div>
              {sqliAnalysis.rows.length === 0 ? (
                <p className="p-4 font-mono text-xs text-slate-400">
                  0 rows returned (No unauthorized data exposed).
                </p>
              ) : (
                <div className="divide-y divide-slate-800 font-mono text-xs">
                  {sqliAnalysis.rows.map((r, i) => (
                    <div key={i} className="px-4 py-2.5 flex items-center justify-between gap-4">
                      <span className="text-slate-200">{r.col1}</span>
                      <span className={sqliAnalysis.isBreached ? 'text-rose-400' : 'text-emerald-400'}>
                        {r.col2}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SIMULATOR 2: DDOS SCRUBBING */}
      {activeSim === 'ddos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-slate-50">
              Edge WAF &amp; Rate-Limit Controls
            </h2>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-slate-300">Botnet Flood Intensity</span>
                <span className="font-mono font-semibold text-rose-400">
                  {attackRate.toLocaleString()} req/sec
                </span>
              </div>
              <input
                type="range"
                min={10000}
                max={450000}
                step={10000}
                value={attackRate}
                onChange={(e) => setAttackRate(Number(e.target.value))}
                aria-label="Botnet flood intensity"
                className="w-full accent-rose-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-slate-300">WAF Per-Client Rate Limit (Normal peak: 1,200 req/s)</span>
                <span className="font-mono font-semibold text-sky-400">
                  {wafLimit.toLocaleString()} req/sec
                </span>
              </div>
              <input
                type="range"
                min={500}
                max={25000}
                step={500}
                value={wafLimit}
                onChange={(e) => setWafLimit(Number(e.target.value))}
                aria-label="WAF rate limit"
                className="w-full accent-sky-500"
              />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 bg-[#0B1120] p-4">
              <div>
                <p className="text-xs font-semibold text-slate-100">HTTP/2 Rapid Reset Shield</p>
                <p className="text-xs text-slate-400">
                  Drops malformed stream resets at the Anycast edge before reaching origin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setH2Shield((prev) => !prev)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  h2Shield
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                }`}
              >
                {h2Shield ? 'Shield Active' : 'Enable Shield'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-5 tabular-nums">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-50">
                Origin Server &amp; User Availability
              </h3>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  ddosMetrics.healthy ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {ddosMetrics.healthy ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
                {ddosMetrics.healthy
                  ? 'Protected & Online'
                  : ddosMetrics.userThrottled
                  ? 'False Positive Throttling'
                  : 'Origin Overloaded'}
              </span>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Origin CPU &amp; Socket Saturation</span>
                  <span className="font-mono text-slate-100">{ddosMetrics.originLoadPct}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      ddosMetrics.originLoadPct >= 75 ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${ddosMetrics.originLoadPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Legitimate Customer Success Rate</span>
                  <span className="font-mono text-slate-100">{ddosMetrics.userSuccessPct}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      ddosMetrics.userSuccessPct < 100 ? 'bg-amber-500' : 'bg-sky-500'
                    }`}
                    style={{ width: `${ddosMetrics.userSuccessPct}%` }}
                  />
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Leaked Attack Traffic Reaching Origin:{' '}
              <span className="font-mono font-semibold text-slate-100">
                {ddosMetrics.leakedAttack.toLocaleString()} req/sec
              </span>
              . Notice how setting the rate limit between 1,500 and 5,000 req/sec alongside the
              HTTP/2 Shield protects availability without blocking legitimate customers.
            </p>
          </div>
        </div>
      )}

      {/* SIMULATOR 3: SHADOW AI DLP */}
      {activeSim === 'ai-dlp' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-50">
              Test Employee AI Prompt Through Egress Proxy
            </h2>
            <textarea
              rows={4}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              aria-label="Employee AI prompt"
              className="w-full rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
            />
            <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 bg-[#0B1120] p-4">
              <div>
                <p className="text-xs font-semibold text-slate-100">AI DLP Gateway Mode</p>
                <p className="text-xs text-slate-400">
                  {dlpEnabled
                    ? 'Enterprise Zero-Retention + PII/Secret Redaction ON'
                    : 'Unmonitored Shadow AI Portal (Direct Egress)'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDlpEnabled((prev) => !prev)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  dlpEnabled ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                }`}
              >
                {dlpEnabled ? 'DLP Guard Active' : 'Enable AI DLP'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-50">
                Outbound Payload Sent to LLM
              </h3>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  !dlpEnabled && aiDlpResult.hasSensitive ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {!dlpEnabled && aiDlpResult.hasSensitive ? (
                  <>
                    <AlertTriangle className="h-4 w-4" />
                    Shadow AI Data Leak
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Safe Prompt Egress
                  </>
                )}
              </span>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 font-mono text-xs leading-relaxed">
              <span className={!dlpEnabled && aiDlpResult.hasSensitive ? 'text-rose-300' : 'text-emerald-300'}>
                {dlpEnabled ? aiDlpResult.maskedText : aiPrompt}
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Enterprise AI DLP intercepts SSNs, API keys, and confidential deal figures in real time
              before prompts leave your network.
            </p>
          </div>
        </div>
      )}

      {/* SIMULATOR 4: POST-QUANTUM CRYPTOGRAPHY */}
      {activeSim === 'pqc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-slate-50">
              Configure TLS Key Exchange &amp; Data Lifetime
            </h2>

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-300">Select Key Exchange Algorithm</p>
              <div className="space-y-2">
                {(
                  [
                    { id: 'rsa2048', label: 'Classical RSA-2048 Key Transport' },
                    { id: 'ecdhe', label: 'Classical ECDHE P-256' },
                    {
                      id: 'mlkem',
                      label: 'Hybrid X25519 + ML-KEM-768 (NIST FIPS 203 Post-Quantum)',
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCipherSuite(item.id)}
                    className={`w-full text-left rounded-lg border px-4 py-2.5 text-xs font-medium transition-colors flex items-center justify-between ${
                      cipherSuite === item.id
                        ? 'border-sky-500 bg-sky-500/10 text-slate-50'
                        : 'border-slate-800 bg-[#0B1120] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span>{item.label}</span>
                    {cipherSuite === item.id && <Lock className="h-3.5 w-3.5 text-sky-400" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-slate-300">Confidential Data Sensitivity Horizon</span>
                <span className="font-mono font-semibold text-sky-400">
                  {retentionYears} years
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={15}
                step={1}
                value={retentionYears}
                onChange={(e) => setRetentionYears(Number(e.target.value))}
                aria-label="Data sensitivity retention years"
                className="w-full accent-sky-500"
              />
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-4">
            <div className="flex items-center gap-2">
              {pqcStatus.safe ? (
                <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0" />
              )}
              <h3
                className={`font-display text-base font-semibold ${
                  pqcStatus.safe ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {pqcStatus.headline}
              </h3>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{pqcStatus.detail}</p>

            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 text-xs text-slate-400 space-y-1">
              <p className="font-semibold text-slate-200">Why Hybrid PQC Matters Today:</p>
              <p>
                Adversaries already intercept encrypted government, healthcare, and M&amp;A traffic
                to store until quantum computers can break RSA/ECC. Hybrid ML-KEM-768 secures it now.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
