import { LabPillar } from '../types/soc';

export interface CareerRank {
  level: number;
  title: string;
  minXp: number;
  tierBadge: string;
  responsibilities: string;
}

export const CAREER_RANKS: CareerRank[] = [
  {
    level: 1,
    title: 'Tier 1 SOC & Security Analyst',
    minXp: 0,
    tierBadge: 'Tier 1',
    responsibilities:
      'Audit network & cloud configurations, triage identity anomalies, verify CVEs, and execute foundational containment across endpoints and IAM.',
  },
  {
    level: 2,
    title: 'Tier 2 Incident Responder & AppSec Engineer',
    minXp: 500,
    tierBadge: 'Tier 2',
    responsibilities:
      'Perform deep host forensics, decode obfuscated malware, defend against DDoS & supply chain tampering, and harden OT/IoT infrastructure.',
  },
  {
    level: 3,
    title: 'Tier 3 Threat Hunter & Security Architect',
    minXp: 1100,
    tierBadge: 'Tier 3',
    responsibilities:
      'Lead proactive threat hunts (Kerberoasting, lateral movement), mitigate zero-day exploits, and investigate privileged insider threats.',
  },
  {
    level: 4,
    title: 'Principal Security & Governance Lead',
    minXp: 1700,
    tierBadge: 'Command',
    responsibilities:
      'Drive ISO/IEC 27001 & NIST CSF compliance, contain Shadow AI / deepfake fraud, and direct Post-Quantum Cryptography (PQC) readiness.',
  },
  {
    level: 5,
    title: 'CISO & Principal Cyber Strategist',
    minXp: 2300,
    tierBadge: 'Executive',
    responsibilities:
      'Master all 11 core security domains, modern threat defenses, and enterprise governance & readiness frameworks.',
  },
];

export function getRankForXp(xp: number): {
  current: CareerRank;
  next: CareerRank | null;
  progressPct: number;
} {
  let current = CAREER_RANKS[0];
  let next: CareerRank | null = CAREER_RANKS[1] ?? null;

  for (let i = 0; i < CAREER_RANKS.length; i++) {
    if (xp >= CAREER_RANKS[i].minXp) {
      current = CAREER_RANKS[i];
      next = CAREER_RANKS[i + 1] ?? null;
    }
  }

  if (!next) {
    return { current, next: null, progressPct: 100 };
  }

  const span = next.minXp - current.minXp;
  const gained = xp - current.minXp;
  const progressPct = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));

  return { current, next, progressPct };
}

export interface SocPlaybookGuide {
  id: string;
  pillar: LabPillar;
  title: string;
  whenToUse: string;
  steps: {
    heading: string;
    detail: string;
    commandsOrChecks: string;
  }[];
}

export const SOC_PLAYBOOK_GUIDES: SocPlaybookGuide[] = [
  {
    id: 'pb-core-domains',
    pillar: 'Core Domains',
    title: 'Network, Cloud, Application, Identity & OT Hardening SOP',
    whenToUse:
      'Hardening cloud firewalls, Kubernetes pods, application code, Zero Trust IAM, and OT/IoT infrastructure.',
    steps: [
      {
        heading: '1. Audit Infrastructure & Code Configurations',
        detail:
          'Check Security Groups for 0.0.0.0/0 exposure, container privileged flags, parameterized SQL queries, and KMS encryption.',
        commandsOrChecks: 'Verify least-privilege IAM, private VPC subnets, and TLS 1.3 / KMS-CMK.',
      },
      {
        heading: '2. Inspect Running Hosts, Containers & OT Nodes',
        detail:
          'Verify running processes, open sockets, and firmware integrity directly on compute or industrial controllers.',
        commandsOrChecks: 'Run ps, netstat -ano, and sha256sum firmware checks.',
      },
      {
        heading: '3. Enforce Zero Trust & Network Segmentation',
        detail:
          'Require phishing-resistant MFA (FIDO2), isolate OT/ICS Modbus zones from IT networks, and patch critical software.',
        commandsOrChecks: 'Block unauthorized cross-zone traffic and enforce conditional access.',
      },
    ],
  },
  {
    id: 'pb-threats',
    pillar: 'Common Threats & Attacks',
    title: 'Ransomware, Social Engineering, DDoS, Supply Chain & Zero-Day SOP',
    whenToUse:
      'Active malware execution, vishing/OAuth social engineering, volumetric DDoS, CI/CD tampering, or zero-day exploitation.',
    steps: [
      {
        heading: '1. Contain Blast Radius Without Destroying Evidence',
        detail:
          'Isolate infected hosts via EDR without rebooting, enable WAF/rate-limiting on DDoS edges, and revoke hijacked OAuth tokens.',
        commandsOrChecks: 'Preserve volatile memory while severing C2 and malicious CI/CD runners.',
      },
      {
        heading: '2. Deobfuscate Payloads & Audit Dependencies',
        detail:
          'Decode Base64 scripts, compare SBOM/NPM checksums, and inspect edge appliances for zero-day webshells.',
        commandsOrChecks: 'Decode -enc commands, verify package SHA-256, apply virtual WAF patches.',
      },
      {
        heading: '3. Eradicate Persistence & Monitor Insider Channels',
        detail:
          'Remove Registry Run keys, scheduled tasks, backdoor services, and revoke excessive insider export access.',
        commandsOrChecks: 'Run autoruns, inspect USB/cloud egress logs, and rotate credentials.',
      },
    ],
  },
  {
    id: 'pb-defense-trends',
    pillar: 'Defense, Governance & Trends',
    title: 'Threat Hunting, ISO/NIST Governance, AI Defense & PQC Readiness SOP',
    whenToUse:
      'Proactive Kerberoasting hunts, ISO/IEC 27001 / NIST CSF audits, Shadow AI / deepfake controls, and post-quantum TLS migration.',
    steps: [
      {
        heading: '1. Hunt Stealthy Telemetry & Automate Detections',
        detail:
          'Query SIEM for Kerberos RC4 (Event 4769 0x17) anomalies and codify SOAR auto-containment playbooks.',
        commandsOrChecks: 'Migrate SPNs to gMSA AES-256 and validate automated SOAR triggers.',
      },
      {
        heading: '2. Map Control Gaps to ISO/IEC 27001 & NIST CSF',
        detail:
          'Evaluate unencrypted backups, missing vendor assessments, and outdated awareness policies against formal controls.',
        commandsOrChecks: 'Document risk register treatments, BIA recovery tiers, and audit evidence.',
      },
      {
        heading: '3. Govern AI Usage & Upgrade to Post-Quantum Cryptography',
        detail:
          'Block unapproved Shadow AI PII uploads, enforce out-of-band deepfake verification, and adopt ML-KEM (Kyber) hybrid TLS.',
        commandsOrChecks: 'Audit TLS key exchange suites and deploy AI DLP guardrails.',
      },
    ],
  },
];
