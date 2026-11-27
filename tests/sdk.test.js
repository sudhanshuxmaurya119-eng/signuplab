import test from 'node:test';
import assert from 'node:assert/strict';
import { createFlagsmithInstance } from '@flagsmith/flagsmith';
import { FLAG, CONVERSION, resolveVariant } from '../src/experiment.js';

test('installed SDK records exposure and conversion with the same identity and no form answers', async () => {
  const requests=[];
  const mockFetch=async(url,options={}) => {
    requests.push({url:String(url),body:options.body});
    return new Response(JSON.stringify({ flags:[{
      feature:{id:1,name:FLAG},enabled:true,feature_state_value:'short',variant:'short',
      metadata:{experiment:{id:9,name:'Signup friction',in_experiment:true}},
    }],traits:[] }),{headers:{'content-type':'application/json'}});
  };
  const client=createFlagsmithInstance();
  try {
    await client.init({environmentID:'fixture-key',identity:'fixture-user',enableEvents:true,fetch:mockFetch,api:'https://fixture.invalid/api/v1/',eventProcessorConfig:{eventsApiUrl:'https://fixture.invalid/'}});
    assert.equal(resolveVariant(client.getAllFlags()[FLAG]),'short');
    assert.equal(client.getAllFlags()[FLAG].experiment.inExperiment,true);
    client.getExperimentFlag(FLAG);
    client.trackEvent(CONVERSION);
    await client.flushEvents();
    const sent=requests.filter(r=>r.body).flatMap(r=>JSON.parse(r.body).events||[]);
    const exposure=sent.find(e=>e.event==='$flag_exposure');
    const conversion=sent.find(e=>e.event===CONVERSION);
    assert.ok(exposure);
    assert.ok(conversion);
    assert.equal(exposure.identifier,conversion.identifier);
    assert.equal(exposure.value,'short');
    assert.equal(exposure.feature_name,FLAG);
    assert.equal(conversion.traits,null);
    assert.ok(!JSON.stringify(sent).includes('email'));
  } finally { await client.close(1000); }
});
