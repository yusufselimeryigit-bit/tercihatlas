import assert from 'node:assert/strict';
import {readCloudEnvelope as env,mayWriteCloudValue as write,classifyCloudSnapshot as classify} from '../js/sync-policy.js';
import {getScopedUserKeys,deleteScopedUserStorage} from '../js/user-local-data.js';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const legacy={updatedAt:'2025-01-01',deviceId:'test',payloadJson:'{"programs":[]}'};
const newer={...legacy,revision:'other',payloadJson:'{"programs":[1]}'};
assert.equal(env(null),null);
assert.throws(()=>env({payloadJson:'bad'}));
assert.equal(write(legacy,env(legacy).token),true);
assert.equal(write(newer,env(legacy).token),false);
assert.equal(write(null,undefined),false);
assert.equal(classify({remote:env(newer),baseToken:env(legacy).token,dirty:true,localExists:true}),'conflict');
assert.equal(classify({remote:env(newer),baseToken:env(legacy).token,dirty:false,localExists:true}),'pull');
assert.equal(classify({remote:null,baseToken:env(legacy).token,dirty:false,localExists:true}),'conflict');
const store=new Map([...getScopedUserKeys('A').map(k=>[k,'a']),...getScopedUserKeys('B').map(k=>[k,'b']),['tercihatlas_guest_state_v2','guest']]);
const storage={getItem:k=>store.get(k)??null,removeItem:k=>store.delete(k)};
deleteScopedUserStorage('A',storage);
assert.equal(store.size,getScopedUserKeys('B').length+1);
assert([...store.values()].every(v=>v==='b'||v==='guest'));
console.log('PASS legacy revision, conflict, missing/invalid snapshot and account-local storage');
const context=vm.createContext({console,URL,JSON,Date,Math,crypto:globalThis.crypto,setTimeout,clearTimeout,navigator:{onLine:true}});
let current=legacy, failRead=false, race=false, writes=0, removed;
const snap=(v)=>({val:()=>v});
const mock={getApps:()=>[],initializeApp:()=>({}),getDatabase:()=>({}),ref:(_,p)=>p,
 get:async()=>{if(failRead)throw new Error('failed fetch');return snap(current);},
 set:async()=>{},remove:async(p)=>{removed=p;},onValue:()=>()=>{},
 runTransaction:async(_,fn)=>{writes++;const v=fn(race?newer:current);if(v===undefined)return {committed:false};current=v;return {committed:true,snapshot:snap(v)};}};
const modules=new Map();
async function load(url){
 if(modules.has(url))return modules.get(url);
 const m=new vm.SourceTextModule(readFileSync(new URL(url),'utf8'),{context,identifier:url,
  importModuleDynamically:async (s)=>{assert(s.startsWith('https://www.gstatic.com/firebasejs/'));const x=new vm.SyntheticModule(Object.keys(mock),function(){for(const [k,v] of Object.entries(mock))this.setExport(k,v);},{context});await x.link(()=>{});await x.evaluate();return x;}});
 modules.set(url,m);return m;
}
const locator=pathToFileURL(resolve('js/firebase-sync.js')).href;
const firebase=await load(locator);
await firebase.link(async(s,m)=>load(new URL(s,m.identifier).href));
await firebase.evaluate();
const f=firebase.namespace;
assert.throws(()=>f.getUserRootPath('A/B'));
failRead=true;await assert.rejects(f.pullUserStateOnce('A'));await assert.rejects(f.pushUserStateToCloud('A',{programs:[]},env(legacy).token));assert.equal(writes,0);
failRead=false;race=true;await assert.rejects(f.pushUserStateToCloud('A',{programs:[]},env(legacy).token),e=>e.code==='sync/conflict');
race=false;const saved=await f.pushUserStateToCloud('A',{programs:[]},env(legacy).token);assert(saved.token.startsWith('rev:'));
await f.deleteUserCloudData('A');assert.equal(removed,'tercihAtlas/users/A');
console.log('PASS mocked Firebase read failure, transaction conflict, legacy migration and owned deletion');
const rules=JSON.parse(readFileSync('database.rules.json','utf8')).rules;
assert.equal(rules['.read'],false);assert.equal(rules['.write'],false);assert.equal(rules.tercihAtlas.users.$uid['.read'],'auth != null && auth.uid === $uid');
assert(!rules.tercihAtlas.users.$uid.state['.validate'].includes('revision'));
const entry=await load(pathToFileURL(resolve('www/js/app.js')).href);
await entry.link(async(s,m)=>{assert(!s.startsWith('http'));return load(new URL(s,m.identifier).href);});
console.log('PASS offline static app module graph, '+modules.size+' local modules; rules shape (not emulator)');
