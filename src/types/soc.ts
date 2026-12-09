export type CareerTier = 1 | 2 | 3 | 4;

export type LabPillar =
  | 'Core Domains'
  | 'Common Threats & Attacks'
  | 'Defense, Governance & Trends';

export type SkillDomain =
  | 'Network & Cloud Security'
  | 'Application & Endpoint Security'
  | 'Data & Identity Security'
  | 'IoT & Critical Infrastructure'
  | 'Malware & Ransomware'
  | 'Phishing & Social Engineering'
  | 'DDoS & Supply Chain Attacks'
  | 'Zero-Day Exploits & Insider Threats'
  | 'Detection & Response'
  | 'Risk & Compliance'
  | 'AI & Quantum Readiness';

export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';

export type ConfigChallenge =
  | {
      type: 'choice';
      prompt: string;
      options: {
        id: string;
        label: string;
        isCorrect: boolean;
        feedback: string;
      }[];
    }
  | {
      type: 'slider';
      prompt: string;
      unit: string;
      min: number;
      max: number;
      step: number;
      initialValue: number;
      safeMin: number;
      safeMax: number;
      tooLowFeedback: string;
      tooHighFeedback: string;
      safeFeedback: string;
    }
  | {
      type: 'simulator';
      prompt: string;
      testPayloadLabel: string;
      testPayloadValue: string;
      vulnerableOutput: string;
      hardenedOutput: string;
      conceptTakeaway: string;
    };

export interface ConfigAuditItem {
  id: string;
  category: string;
  target: string;
  currentState: string;
  recommendedFix: string;
  isMisconfigured: boolean;
  riskNote: string;
  iocId?: string;
  challenge?: ConfigChallenge;
}

export interface ThreatIntelRecord {
  indicator: string;
  type: 'IP' | 'Domain' | 'Hash' | 'CVE' | 'Package' | 'Artifact';
  verdict: 'Malicious' | 'Suspicious' | 'Clean' | 'Vulnerable';
  detections: string;
  asnOrRegistrar: string;
  country: string;
  domainAge?: string;
  tags: string[];
  summary: string;
  iocId?: string;
}

export interface EndpointProcess {
  pid: number;
  ppid: number;
  name: string;
  user: string;
  commandLine: string;
  startedAt: string;
  risk: 'Malicious' | 'Suspicious' | 'Benign' | 'SystemCritical';
  encodedPayload?: string;
  decodedPayload?: string;
  iocId?: string;
  note: string;
}

export interface EndpointNetworkConn {
  id: string;
  localAddr: string;
  remoteIp: string;
  remotePort: number;
  protocol: 'TCP' | 'UDP';
  processName: string;
  pid: number;
  state: string;
  risk: 'Malicious' | 'Suspicious' | 'Benign';
  iocId?: string;
  note: string;
}

export interface EndpointPersistenceItem {
  id: string;
  type:
    | 'Registry Run Key'
    | 'Scheduled Task'
    | 'Windows Service'
    | 'Container / K8s Mount'
    | 'Cloud IAM Key'
    | 'Firmware / Binary'
    | 'OAuth App Grant';
  location: string;
  value: string;
  risk: 'Malicious' | 'Suspicious' | 'Benign';
  iocId?: string;
  note: string;
}

export interface EndpointMachine {
  hostname: string;
  os: string;
  ipAddress: string;
  assignedUser: string;
  department: string;
  edrAgentStatus: string;
  shouldIsolate: boolean;
  isolationRationale: string;
  processes: EndpointProcess[];
  networkConnections: EndpointNetworkConn[];
  persistenceItems: EndpointPersistenceItem[];
  terminalResponses: Record<string, string>;
  suggestedCommands: string[];
}

export interface SiemLogEvent {
  id: string;
  timestamp: string;
  source: string;
  eventId: string;
  user: string;
  host: string;
  sourceIp: string;
  location: string;
  message: string;
  severity: 'Critical' | 'Warning' | 'Info';
  isKeyEvidence: boolean;
  iocId?: string;
}

export interface InvestigationStep {
  id: string;
  order: number;
  title: string;
  objective: string;
  recommendedTool: 'config' | 'intel' | 'endpoint' | 'siem' | 'verdict';
  hint: string;
  completionCondition:
    | { type: 'apply_fix'; itemId: string }
    | { type: 'flag_ioc'; iocId: string }
    | { type: 'lookup_intel'; indicator: string }
    | { type: 'decode_process'; pid: number }
    | { type: 'kill_process'; pid: number }
    | { type: 'remove_persistence'; itemId: string }
    | { type: 'isolate_host' }
    | { type: 'run_terminal' }
    | { type: 'submit_verdict' };
}

export interface ContainmentOption {
  id: string;
  label: string;
  description: string;
  correct: boolean;
  feedback: string;
}

export interface ClassificationOption {
  id: string;
  label: string;
  correct: boolean;
}

export interface MitreOption {
  id: string;
  label: string;
  correct: boolean;
}

export interface Scenario {
  id: string;
  incidentCode: string;
  title: string;
  pillar: LabPillar;
  tier: CareerTier;
  roleTitle: string;
  domain: SkillDomain;
  severity: Severity;
  slaMinutes: number;
  maxXp: number;
  alertSource: string;
  receivedAt: string;
  briefSummary: string;
  labScenarioContext: string;
  configAudits: ConfigAuditItem[];
  threatIntel: ThreatIntelRecord[];
  endpoint: EndpointMachine;
  siemLogs: SiemLogEvent[];
  expectedIocs: {
    id: string;
    label: string;
    description: string;
  }[];
  playbookSteps: InvestigationStep[];
  classificationOptions: ClassificationOption[];
  mitreOptions: MitreOption[];
  containmentOptions: ContainmentOption[];
  debriefSummary: string;
}

export interface ScenarioAttemptResult {
  scenarioId: string;
  completedAt: string;
  totalScore: number;
  grade: 'S' | 'A' | 'B' | 'C';
  xpEarned: number;
  breakdown: {
    evidenceScore: number;
    endpointScore: number;
    verdictScore: number;
    efficiencyScore: number;
  };
  hintsUsed: number;
  elapsedSeconds: number;
  mistakes: string[];
  correctHighlights: string[];
}

export interface AnalystProgress {
  analystName: string;
  totalXp: number;
  completedScenarios: Record<string, ScenarioAttemptResult>;
  activeScenarioId: string;
}
