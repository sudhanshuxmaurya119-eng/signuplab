# Submission checklist

- [x] All team members registered; team size 1–4.
- [x] Public GitHub repository created and source pushed.
- [x] README setup verified from a clean clone.
- [x] Flagsmith environment and warehouse connected.
- [x] Multivariate flag, keyed variation, occurrence metric and experiment created.
- [x] Live exposure and conversion ingestion verified in Flagsmith.
- [x] Simulation isolated and labelled; assumptions disclosed.
- [x] Actual Flagsmith results captured with limitations.
- [x] Working demo recorded, uploaded and accessible to judges.
- [x] Submission form completed with repo, README and demo links.
- [x] Confirmation checked before 29 November 2026, 8 PM IST.

## Suggested description

SignupLab tests whether reducing required onboarding fields from six to three increases signup completion. Flagsmith assigns persistent anonymous visitors, records form exposures and collects signup completion events. A reproducible, explicitly labelled simulator can validate the pipeline in an isolated environment. The app separates device-local counts from authoritative Flagsmith inference and never sends form answers. Real-world effectiveness remains subject to sufficient real-user evidence.

## Fill before submission

- Public GitHub URL: https://github.com/sudhanshuxmaurya119-eng/signuplab
- Live app URL: https://signuplab-toggle-wars-sudhanshu.infinitebrioche8.chatgpt.site (public demo)
- Demo video URL: https://youtu.be/zDbll0pEeRs (unlisted; revised neural narration; approximately 2:54 on YouTube)
- Flagsmith experiment evidence: `docs/EVIDENCE.md` and `src/evidence.json`; dashboard experiment 1135.
- Data source, run size and assumptions: 500 synthetic visitors, seed 42; assumed conversion probabilities 36% control and 48% short.
- Actual observed results and limitations: control 87/240 (36.3%), short 123/260 (47.3%); Flagsmith reported +30.5% lift and 98% win probability. Validates instrumentation only, not human behaviour. Captured snapshot predates subsequent QA events.
- Team members / contributions: Solo submission, Sudhanshu Maurya. Built with AI coding assistance; review and explain the code before submission.

Do not submit placeholders as evidence. This checklist is not an entry or confirmation.

## Submission confirmed

WeMakeDevs displayed **SUBMITTED** for **SignupLab — Measure the friction**, a solo entry in **[Track 1] Test Something Real**, filed by Sudhanshu Maurya on **27 November 2026 at 2:23 PM IST**. The confirmation included the demo video, GitHub repository, live app, experiment write-up, screenshot and feedback.

The video uses actual app captures and synthetic neural narration, disclosed in its YouTube description. Confirmation screenshot is retained locally under ignored `artifacts/demo/submission-confirmation.jpg`.
