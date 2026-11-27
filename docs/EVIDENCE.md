# Captured experiment evidence

Verified on 27 November 2026 at approximately 13:51 IST (08:21 UTC).

## Live configuration

- Project: My first project (56745), within the user's existing free organisation.
- Isolated environment: SignupLab Hackathon.
- Experiment: SignupLab: signup friction — synthetic pipeline validation (1135).
- Status observed: Running.
- Flag: `signup_form_length`, enabled in the test environment; `control` and keyed `short` variation.
- Enrolment: 100% of eligible identities, 50/50 target allocation.
- Primary metric: Signup completed (1184), occurrence of `signup_completed`, higher is better.
- Warehouse: Flagsmith managed warehouse, connected successfully.
- Dashboard: https://app.flagsmith.com/project/56745/environment/AxdsxW3GcUmZPkatZtAsBS/experiments/1135

## Completed simulation

Run ID: `synthetic-1795767640123-42`. All 500 identities processed successfully; seed 42. Conversion probabilities assumed by the simulator: control 36%, short 48%. The SDK received real variant assignments and sent real exposure/conversion events to Flagsmith. The generator's full local output is in ignored `artifacts/`; `src/evidence.json` contains a shareable aggregate snapshot without visitor identifiers.

| Variant | Unique exposures | Conversions in generator | Flagsmith occurrence rate |
|---|---:|---:|---:|
| Control | 240 | 87 | 36.3% |
| Short | 260 | 123 | 47.3% |

Observed Flagsmith Bayesian output: short variant +30.5% relative lift; 98% chance to be best; 95% credible interval for relative lift [2.9%, 58.1%]. Allocation was 48% / 52%, consistent with random bucketing rather than a forced equal count.

**Interpretation:** this validates the feature assignment → exposure → conversion → warehouse → analysis pipeline. The apparent improvement is driven by explicit simulation assumptions. It does not establish a real human behaviour effect or justify a production rollout.

## Browser checks

- The connected browser app displayed the six-field control form with the label `Flagsmith assigned`.
- A manual QA completion with dummy form values reached the success view; form values were discarded.
- This manual QA happened after the 500-visitor snapshot; future refreshed dashboard totals can therefore differ from the snapshot.
- Earlier preview checks covered both form lengths, required-field validation, local count updates and labelled synthetic illustrations.
- Six automated tests pass, including a mocked installed-SDK contract test verifying exposure/conversion identity consistency and absence of form-answer data in events.

## Submission status

The repository and live app are public. The revised narrated demo is unlisted at https://youtu.be/zDbll0pEeRs. WeMakeDevs confirmed the solo Track 01 submission on 27 November 2026 at 2:23 PM IST. See `docs/SUBMISSION.md` for the recorded confirmation.
