import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import worker from './src/counter.js';

const origin='https://preunbb.github.io';
const tracker=fs.readFileSync(new URL('../../data/analytics.js',import.meta.url),'utf8');
function browser(site,page){
 const events=[],window={location:{origin:site}};
 vm.runInNewContext(tracker,{window,document:{currentScript:{dataset:{page}}},
  fetch:async(url,opts)=>events.push(JSON.parse(opts.body))});
 return {events,visit:window.DATA_ANALYTICS.visit};
}
test('deduplicate tab changes and ignore previews',()=>{
 const {events,visit}=browser(origin);
 for(const tab of ['stories','characters','characters','connections','connections','captions','characters','ratings'])visit(tab);
 assert.deepEqual(events,[{page:'characters'},{page:'connections'},{page:'characters'}]);
 assert.deepEqual(browser(origin,'over-easy-products').events,[{page:'over-easy-products'}]);
 assert.deepEqual(browser('http://localhost','stats').events,[]);
});
test('separate daily counters, reject unknown or mixed events',async()=>{
 const counts=new Map();
 const env={VIEWS:{get:key=>counts.get(key)??null,put:(key,n)=>counts.set(key,n)}};
 const hit=async body=>(await worker.fetch(new Request('https://example.org/v1/hit',{
  method:'POST',headers:{Origin:origin},body:JSON.stringify(body)}),env)).status;
 for(const page of ['characters','connections','about','scenes','fanart','music','other-creators','over-easy-products','stats','dragon-longevity','about'])
  assert.equal(await hit({page}),204);
 assert.equal(await hit({storyId:1}),204);
 assert.equal(await hit({captionSlug:'about'}),204);
 for(const body of [{page:'stories'},{page:'unknown'},{page:'about',storyId:1},{page:'about',captionSlug:'about'},null])
  assert.equal(await hit(body),400);
 assert.equal(counts.size,12);
 const day=new Date().toISOString().slice(0,10);
 assert.equal(counts.get('p:'+day+':about'),'2');
 assert.equal(counts.get('c:'+day+':about'),'1');
 assert.equal(counts.get('v:'+day+':1'),'1');
});
