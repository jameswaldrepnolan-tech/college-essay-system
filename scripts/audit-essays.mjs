#!/usr/bin/env node
/**
 * Deterministic College Essay & Scholarship Packet Auditor
 * Checks exact word/character limits, zero em-dashes, AI staging, AI clichés,
 * and optional topic-overlap words (e.g., your main Common App essay topic).
 *
 * Usage:
 *   node scripts/audit-essays.mjs <file1.md> [file2.md ...]
 *   node scripts/audit-essays.mjs --ban-topic "cross country,5K,varsity runner" essays.md
 */
import fs from "node:fs";
import path from "node:path";

const BANNED_RULES = [
  { id: "em-dash", label: "Em-dash or double-dash (— / --)", regex: /—|--/g, severity: "ERROR" },
  { id: "hl-sl-spam", label: "Stiff IB level label ('Higher Level' / 'Standard Level')", regex: /\b(?:Higher|Standard)\s+Level\b/gi, severity: "WARN" },
  { id: "ai-staging", label: "AI staging ('it's not X, it's Y' / 'not only X, but also Y')", regex: /\b(?:it['’]s not (?:just|only|about)\b[^.!?\n]{1,50}\bit['’]s|not only\b[^.!?\n]{1,60}\bbut also)\b/gi, severity: "ERROR" },
  { id: "ai-cliches", label: "Banned AI cliché word", regex: /\b(?:delve(?:d|s|ing)?|tapestry|testament to|pivotal|symphony|beacon|ever-evolving|transformative journey|unwavering commitment|sparked (?:a|my) passion|ignited my passion|game[- ]changer|foster(?:ed|ing|s)?|moreover|furthermore|in conclusion|quietly|actually)\b/gi, severity: "WARN" },
  { id: "ai-mention", label: "Mention of AI/LLMs inside application prose", regex: /\b(?:ChatGPT|OpenAI|Claude|Gemini|LLM|artificial intelligence|AI-generated|AI-assisted)\b/gi, severity: "ERROR" },
];

function extractCodeBlocks(markdown) {
  const blocks = [];
  const headerRegex = /^#{2,3}\s+(.+)$/gm;
  const fenceRegex = /```text\r?\n([\s\S]*?)```/g;

  const headers = [];
  let hm;
  while ((hm = headerRegex.exec(markdown)) !== null) {
    headers.push({ index: hm.index, title: hm[1].trim() });
  }

  let fm;
  while ((fm = fenceRegex.exec(markdown)) !== null) {
    let title = "Untitled Block";
    for (const h of headers) {
      if (h.index < fm.index) title = h.title;
    }
    const text = fm[1].replace(/\r\n/g, "\n").trim();
    blocks.push({ title, text });
  }
  return blocks;
}

function parseLimits(title) {
  const clean = title.replace(/(\d),(\d{3})/g, "$1$2");
  const maxW = clean.match(/(?:max|<=|limit:?)\s*(?:\d+\s*[-–]\s*)?(\d+)\s*w(?:ords?)?/i);
  const minW = clean.match(/(\d+)\s*[-–]\s*(\d+)\s*w(?:ords?)?/i);
  const maxC = clean.match(/(?:max|<=)\s*(\d+)\s*char/i);
  return {
    minWords: minW ? Number(minW[1]) : null,
    maxWords: maxW ? Number(maxW[1]) : (minW ? Number(minW[2]) : null),
    maxChars: maxC ? Number(maxC[1]) : null,
  };
}

const KNOWN_AI_POLICIES = {
  brown: { school: "Brown University", tier: "L4_strict_zero_ai", url: "https://admission.brown.edu/ask/application-policies" },
  caltech: { school: "Caltech", tier: "L1_brainstorm_only", url: "https://www.admissions.caltech.edu/apply/first-year-applicants/supplemental-application-essays" },
  yale: { school: "Yale University", tier: "L4_strict_zero_ai", url: "https://admissions.yale.edu/advice-putting-together-your-application" },
  "georgia tech": { school: "Georgia Tech", tier: "L1_brainstorm_only", url: "https://admission.gatech.edu/first-year/essays" },
  princeton: { school: "Princeton University", tier: "L4_strict_zero_ai", url: "https://admission.princeton.edu/apply/application-checklist" },
  uc: { school: "University of California", tier: "L4_strict_zero_ai", url: "https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-freshman/personal-insight-questions.html" },
};

const PINKER_NOMINALIZATION_RE = /\b[a-z]{5,}(?:tion|sion|ment|ance|ence|ity)\b/gi;

const rawArgs = process.argv.slice(2);
const targetFiles = [];
let overlapTerms = [];
let aiPolicySchool = "";
let cowenPrompt = false;

for (let i = 0; i < rawArgs.length; i++) {
  if (rawArgs[i] === "--ban-topic" && rawArgs[i + 1]) {
    overlapTerms = rawArgs[i + 1]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    i++;
  } else if (rawArgs[i] === "--ai-policy" && rawArgs[i + 1]) {
    aiPolicySchool = rawArgs[i + 1].trim();
    i++;
  } else if (rawArgs[i] === "--cowen-prompt") {
    cowenPrompt = true;
  } else {
    targetFiles.push(rawArgs[i]);
  }
}

if (aiPolicySchool) {
  const q = aiPolicySchool.toLowerCase();
  const match = Object.entries(KNOWN_AI_POLICIES).find(([k, v]) => q.includes(k) || v.school.toLowerCase().includes(q));
  if (match) {
    const p = match[1];
    console.log(`[AI POLICY BANNER] ${p.school}: ${p.tier} | Verified .edu source: ${p.url}`);
  } else {
    console.log(`[AI POLICY BANNER] ${aiPolicySchool}: Default strict zero-rewrite diagnostic mode.`);
  }
}

if (targetFiles.length === 0) {
  console.error("Usage: node scripts/audit-essays.mjs [--ban-topic \"term1,term2\"] [--ai-policy Brown] [--cowen-prompt] <file1.md> [file2.md ...]");
  process.exit(1);
}

const overlapRegex = overlapTerms.length
  ? new RegExp(`\\b(?:${overlapTerms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "gi")
  : null;

let totalErrors = 0;
let totalWarnings = 0;

for (const file of targetFiles) {
  const fullPath = path.resolve(file);
  const content = fs.readFileSync(fullPath, "utf8");
  const blocks = extractCodeBlocks(content);
  console.log(`\n=== AUDITING ${path.basename(file)} (${blocks.length} essay blocks) ===`);

  for (const block of blocks) {
    const isHistorical = /Historical Record|Already Submitted/i.test(block.title);
    const words = block.text ? block.text.split(/\s+/).length : 0;
    const chars = block.text.length;
    const limits = parseLimits(block.title);
    const errs = [];
    const warns = [];

    if (limits.maxWords && words > limits.maxWords) errs.push(`OVER WORD LIMIT: ${words}/${limits.maxWords}`);
    if (limits.minWords && words < limits.minWords) errs.push(`UNDER MIN WORDS: ${words}/${limits.minWords}`);
    if (limits.maxChars && chars > limits.maxChars) errs.push(`OVER CHAR LIMIT: ${chars}/${limits.maxChars}`);

    if (!isHistorical) {
      for (const rule of BANNED_RULES) {
        const matches = block.text.match(rule.regex);
        if (matches) {
          const msg = `${rule.label}: [${[...new Set(matches)].join(", ")}]`;
          if (rule.severity === "ERROR") errs.push(msg);
          else warns.push(msg);
        }
      }
      if (overlapRegex) {
        const hits = block.text.match(overlapRegex);
        if (hits) errs.push(`OVERLAP WITH MAIN ESSAY TOPIC: [${[...new Set(hits)].join(", ")}]`);
      }
      const nomHits = block.text.match(PINKER_NOMINALIZATION_RE) || [];
      if (words >= 40 && nomHits.length / words > 0.08) {
        warns.push(`PINKER NOMINALIZATION DENSITY: ${nomHits.length}/${words} words (${((nomHits.length / words) * 100).toFixed(1)}% -sion/-tion/-ment)`);
      }
      if (cowenPrompt) {
        console.log(`\n--- ZERO-REWRITE COWEN CRITIQUE PROMPT (${block.title}) ---`);
        console.log("1. Single most specific, non-generic fact? 2. Most brochure-like line? 3. Missing concrete scene/number? 4. One question left after 45s read?");
      }
    }

    totalErrors += errs.length;
    totalWarnings += warns.length;

    const status = isHistorical ? "HISTORICAL" : errs.length ? "FAIL" : warns.length ? "WARN" : "PASS";
    console.log(`[${status}] ${block.title} | ${words}w / ${chars}c`);
    for (const e of errs) console.log(`   ERROR: ${e}`);
    for (const w of warns) console.log(`   WARN:  ${w}`);
  }
}

console.log(`\nSUMMARY: ${totalErrors} error(s), ${totalWarnings} warning(s).`);
if (totalErrors > 0) process.exit(1);
