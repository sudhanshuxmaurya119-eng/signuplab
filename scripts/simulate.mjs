import { createFlagsmithInstance } from '@flagsmith/flagsmith';
import { FLAG, CONVERSION, resolveVariant, seededRandom } from '../src/experiment.js';
import { writeFile, mkdir } from 'node:fs/promises';

// Never silently pollute an environment. This command requires an explicit opt-in.
const key = process.env.VITE_FLAGSMITH_ENVIRONMENT_ID;
if (process.env.SIMULATE_CONFIRM !== 'dedicated-test-environment') {
  console.error('Simulation stopped: set SIMULATE_CONFIRM=dedicated-test-environment in .env after selecting an isolated Flagsmith environment.');
  process.exit(1);
}
if (!key) { console.error('Missing VITE_FLAGSMITH_ENVIRONMENT_ID. No traffic was sent.'); process.exit(1); }
const count = Number(process.env.SIMULATE_COUNT || 500);
const seed = Number(process.env.SIMULATE_SEED || 42);
if (!Number.isInteger(count) || count<1 || count>2000 || !Number.isInteger(seed)) throw new Error('Count must be 1–2000 and seed must be an integer.');
const runId = `synthetic-${Date.now()}-${seed}`;
const events=[];
let next=0;
let processed=0;
let stopped=false;
async function visitor(i) {
  const client=createFlagsmithInstance();
  const identity=`${runId}-${i}`;
  try {
    const failures=[];
    const transport=async(...args)=>{
      try { const response=await fetch(...args); if(!response.ok) failures.push(`HTTP ${response.status}`); return response; }
      catch(error) { failures.push(error.message); throw error; }
    };
    const options={environmentID:key,identity,enableEvents:true,fetch:transport,api:process.env.VITE_FLAGSMITH_API_URL||'https://edge.api.flagsmith.com/api/v1/'};
    if(process.env.VITE_FLAGSMITH_EVENTS_URL) options.eventProcessorConfig={eventsApiUrl:process.env.VITE_FLAGSMITH_EVENTS_URL};
    await client.init(options);
    const raw=client.getAllFlags()[FLAG];
    if(!raw?.experiment?.inExperiment) throw new Error('Identity not enrolled. Start the experiment with 100% traffic before simulation.');
    const variant=resolveVariant(raw);
    client.getExperimentFlag(FLAG);
    events.push({identity,variant,type:'exposure',source:'synthetic'});
    const converted=seededRandom(seed+i)()<(variant==='short'?0.48:0.36);
    if(converted) { client.trackEvent(CONVERSION,{metadata:{source:'synthetic',run_id:runId,seed}}); events.push({identity,variant,type:'conversion',source:'synthetic'}); }
    await client.flushEvents();
    if(failures.length) throw new Error(`SDK transport reported ${failures.join(', ')}`);
    processed++;
    if(processed%25===0) console.log(`Processed ${processed}/${count} simulated identities`);
  } catch(error) {
    console.error(`Stopped at identity ${i}: ${error.message}. Partial events may have been sent; do not claim the run completed.`);
    process.exitCode=1; stopped=true;
  } finally { await client.close(5000); }
}
async function worker() { while(!stopped && next<count) { const i=next++; await visitor(i); } }
await Promise.all(Array.from({length:4},worker));
await mkdir('artifacts',{recursive:true});
const output=`artifacts/${runId}.json`;
await writeFile(output,JSON.stringify({source:'synthetic',runId,seed,count,processed,assumptions:{controlRate:0.36,shortRate:0.48},completed:!process.exitCode,events},null,2));
console.log(`Saved labelled run to ${output}. Assumed probabilities validate plumbing, not the hypothesis. Verify warehouse ingestion in Flagsmith.`);
// The browser-oriented SDK may retain internal interval handles in a CLI process.
process.exit(process.exitCode||0);
