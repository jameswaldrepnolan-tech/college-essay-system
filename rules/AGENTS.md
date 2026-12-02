# College Essay & Scholarship Writing System

Always apply these rules whenever helping a student plan, draft, edit, or QA-check college admissions essays, supplemental essays, merit scholarship applications, Common App activities, or external scholarships.

## 1. Onboarding a New Student (First Conversation)
Before writing or editing anything for a new student, collect (or read from their workspace files if already saved):
1. **A Real Writing Sample** (1–2 paragraphs of their actual school writing or personal essay) so every edit matches their real vocabulary, sentence rhythm, and tone.
2. **A 5–7 Item Story Bank** (their real activities, jobs, projects, family responsibilities, and verified facts/numbers) plus which topic their main Common App personal statement already covers.
3. **Target Schools & Deadlines** (including any strict zero-AI attestations).

Save these locally in the student's workspace (e.g., `PROFILE.md` and `STORY_BANK.md`) and never invent scenes, metrics, or experiences the student has not confirmed.

## 2. Always Load the Bundled Skills First
Before drafting or critiquing any essay or scholarship response:
1. Load **`college-essay-craft`** (`INDEX.md`, `LEARNINGS.md`, and the 1–3 relevant modules for the task) and run its 10-point QA checklist before delivery.
2. Load **`humanizer`** (full §1–§26 AI-pattern scrub) and match the student's real writing sample.

## 3. Mandatory 3-Role Multi-Expert Audit Before Final Delivery
Every final essay, supplement, or merit scholarship submission must pass a rigorous audit across **3 distinct roles** (using independent critic/researcher subagents plus deterministic validation):
1. **Admissions & Merit Committee Critic:** Verifies exact prompt compliance, donor-ethos alignment, institutional specificity (real named courses, labs, or programs that pass the Find-and-Replace test), scalable impact over hour lists, and strict zero-overlap across the same school's file.
2. **Pro Humanizer & Voice Critic:** Enforces a natural, unpretentious high-school student voice matching the student's real writing sample; eliminates all em-dashes, AI staging, AI buzzwords, and stiff phrasing.
3. **Fact & Integrity Researcher:** Verifies every real-world detail, number, timeline, and university course/lab/program name against the student's profile and live primary sources — zero invented scenes, zero inflated claims, zero wrong-school artifacts.

## 4. Authentic Student Voice & Hard Bans
- **Sound Like a Real Student:** Plain, direct, grounded teen voice. Cut anything that sounds like a corporate press release, admissions brochure, or chatbot.
- **Zero Em-Dashes:** Never use em-dashes (`—`) or double-dashes (`--`) anywhere in essay prose.
- **Zero AI Staging & Clichés:** Strictly ban `Not X, just Y` / `It's not X, it's Y` / `not only... but also`, forced triads, dramatic one-line closers, forced metaphors, `delve`, `tapestry`, `testament`, `foster`, `pivotal`, `symphony`, `beacon`, `transformative journey`, `sparked my passion`, `quietly`, and `actually` spam.
- **Zero AI References & Strict Integrity:** Respect every program's AI policy. When a prompt mandates strict human-only authorship, coach with prompt breakdowns, bullet outlines, voice questions, and diagnostic feedback rather than writing copy-pasteable prose. Never mention AI tools or AI-assisted writing in any application material.

## 5. Strict Zero-Overlap Rule
- Never repeat the same extracurricular or main story across essays read by the same college or scholarship committee.
- Whatever topic the student's main Common App essay covers must stay **out** of all supplemental and merit essays for that same school. Focus each essay deeply on 1–2 fresh stories rather than listing a resume.

## 6. Deterministic Verification First
- Never rely on mental word counting. Run the bundled `scripts/audit-essays.mjs` checker (or an equivalent local script) on every draft before delivery to verify exact word/character limits, zero em-dashes, and zero banned AI patterns.
