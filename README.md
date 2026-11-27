# SignupLab — Measure the friction

A focused entry for Toggle Wars, Track 01: Test Something Real. SignupLab compares a six-field signup form with a three-field version using Flagsmith Experimentation.

[Demo video](https://youtu.be/zDbll0pEeRs) · [Live app](https://signuplab-toggle-wars-sudhanshu.infinitebrioche8.chatgpt.site) · [Public source repository](https://github.com/sudhanshuxmaurya119-eng/signuplab) · [Captured experiment evidence](docs/EVIDENCE.md) · [Demo script](docs/DEMO-SCRIPT.md)

**Hypothesis:** asking for company, role and development experience after initial signup, rather than upfront, increases signup completion.

## Current status

The app runs in local preview when no Flagsmith SDK key is configured. Preview is clearly labelled and sends no events to Flagsmith. A configured key enables the real SDK integration; it does not by itself prove an experiment is running. The configured hackathon environment has a running experiment and managed warehouse. A 500-visitor synthetic run was verified in the Flagsmith dashboard on 27 November 2026; see `docs/EVIDENCE.md`. The app includes a frozen aggregate snapshot with provenance. No real-user results or real-world winner are claimed.

## Run locally

Node.js 22+ and npm are required.

```sh
npm ci
npm run dev
```

Open the printed local URL. Routes are Overview, Try the experiment, Results and Experiment protocol. You can switch between preview forms and complete them without a Flagsmith account.

```sh
npm test
npm run build
npm run preview
```

## Connect Flagsmith Cloud

1. Create a free Flagsmith Cloud account and a project named SignupLab.
2. Use a dedicated environment for hackathon simulation. Never mix simulated visitors into a production or real-user study.
3. In Environment Settings > Warehouse, connect the managed Flagsmith warehouse (or an available supported warehouse). Verify your account has Experimentation access.
4. Create an enabled multivariate flag `signup_form_length` with string control value `control`.
5. Add a variation with value `short` and **variation key** `short`. Keys are required for exposure attribution.
6. Create the metric `Signup completed`: event `signup_completed`, aggregation **Occurrence**, direction **Higher is better**.
7. Create an experiment on that flag. Enter the hypothesis, use 100% traffic, split 50/50 between control and short, and choose the metric as primary.
8. Copy `.env.example` to `.env.local` and set `VITE_FLAGSMITH_ENVIRONMENT_ID` to the **client-side SDK environment key**. Never use a server or admin key in browser variables. Optionally set `VITE_FLAGSMITH_EXPERIMENT_URL` to the dashboard URL.
9. Start the experiment from Flagsmith and restart Vite. Try a signup, then check exposures and the metric in Flagsmith. The app disables completion for identities not enrolled in a running experiment.

The browser SDK is `@flagsmith/flagsmith` (locked by package-lock.json). `src/tracking.js` initializes it with events enabled and a persistent anonymous ID. It reads the assigned flag, displays the corresponding form, then calls `getExperimentFlag` at display time to record exposure. A valid submission calls `trackEvent('signup_completed')` and `flushEvents()` using the same identity.

Form answers are neither stored nor sent. This is an onboarding experiment prototype: it does not create a real account or send email.

## Experiment design

| | Original | Simplified |
|---|---|---|
| Value | `control` | `short` |
| Fields | Name, email, building interest, company/college, role, experience | Name, email, building interest |
| Metric | Unique completed signups / unique exposed visitors | Same |
| Allocation | 50% | 50% |

Shared page copy, field order and validation remain the same. Visitor assignment is persistent. Local event counts deduplicate identities and require a matching exposure before counting a conversion. Clear browser storage only when intentionally resetting local QA; clearing it changes the anonymous identity if the identity key is removed.

The Results view is a **device-local descriptive log**, not the Flagsmith global dashboard. It makes no Bayesian inference or winning claim. Preview and live events carry source labels. Preview and each configured environment use separate local event storage keys. The captured Flagsmith snapshot is displayed separately from device-local counts.

The optional synthetic illustration generates 500 identities with seed 42 and assumed completion probabilities of 36% and 48%. Those assumptions intentionally create a possible difference; this is **not behavioural evidence**. JSON export records the data source and assumptions.

## Send labelled simulation traffic to Flagsmith

Only use a dedicated test environment. Set the same client-side key in `.env` (the CLI reads `.env`, Vite also reads `.env.local`). Add:

```dotenv
SIMULATE_CONFIRM=dedicated-test-environment
```

Then run:

```sh
npm run simulate
```

Optional environment variables: `SIMULATE_COUNT` (1–2000; default 500), `SIMULATE_SEED` (default 42). The script uses four bounded workers, takes assignments from Flagsmith, emits SDK exposures and conversions, flushes events, and saves a labelled JSON run under ignored `artifacts/`. It stops on an error and marks partial runs incomplete. A flush call alone is not proof of ingestion: confirm identities and conversions in the warehouse/dashboard. Refresh results as allowed by Flagsmith.

## Interpret and roll out

Use the Flagsmith results page for exposures, conversion, lift, credible intervals and win probability. Check allocation and event quality. A hackathon simulation demonstrates integration only; a real behavioural study needs an appropriate sample size, observation period and guardrails. Do not roll out a winner just because simulated probabilities favoured it. Report inconclusive real-world evidence honestly. Roll out only after human review, and retain a rollback plan.

## Architecture

```text
Browser → anonymous visitor ID → Flagsmith assignment
       → render assigned signup → record SDK exposure
       → valid signup → completion event → warehouse → Flagsmith results

Browser-local log → descriptive counts and JSON export
Synthetic illustration → isolated, labelled local dataset
Opt-in CLI simulator → isolated Flagsmith test environment
```

Vite bundles a vanilla JavaScript SPA. No backend or personal-data database is needed because the measured action is completion of the prototype form. Static hosting works on Sites or another static host. Variables are embedded at build time: rebuild/redeploy after environment changes. In preview without a key, no live experiment is running.

## Submission materials

See `docs/DEMO-SCRIPT.md` and `docs/SUBMISSION.md`. Publish a public GitHub repository, provide the README and record a short working demo. The solo Track 01 entry was confirmed submitted on 27 November 2026 at 2:23 PM IST; see `docs/SUBMISSION.md`.

## References

- https://www.wemakedevs.org/hackathons/flagsmith/rules
- https://docs.flagsmith.com/experimentation
- https://docs.flagsmith.com/experimentation/run-an-experiment
- https://docs.flagsmith.com/experimentation/set-up-with-a-coding-agent

## License

MIT. Dependencies retain their own licenses.
