import assert from 'node:assert/strict';
import fs from 'node:fs';
const ns='demo-tercihatlas-rtdb-rules-default-rtdb',base='http://127.0.0.1:19090';
const uidtoken=uid=>{
 const seconds=Math.floor(Date.now()/1000), b=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
 return b({alg:'none',typ:'JWT'})+'.'+b({iss:'https://securetoken.google.com/demo-tercihatlas-rtdb-rules',aud:'demo-tercihatlas-rtdb-rules',iat:seconds,exp:seconds+3600,auth_time:seconds,sub:uid,user_id:uid,firebase:{identities:{},sign_in_provider:'custom'}})+'.';
};
async function req(method,path,uid,data,admin=false){
 const url=new URL(base+path+'.json');url.searchParams.set('ns',ns);
 if(uid)url.searchParams.set('auth',uidtoken(uid));
 const headers={'content-type':'application/json'};if(admin)headers.authorization='Bearer owner';
 const r=await fetch(url,{method,headers,body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(6000)});
 return {status:r.status,json:await r.json()};
}
const a='synthetic-a',b='synthetic-b',p='/tercihAtlas/users/',pa=p+a,pb=p+b;
const legacy={updatedAt:'2026-01-01',deviceId:'synthetic',programCount:0,scenarioCount:1,examCount:0,payloadJson:'{"programs":[]}'},modern={...legacy,revision:'revision-demo'};
const profile={displayName:'Synthetic',email:'example@example.invalid',targetRank:1234,updatedAt:'2026-01-01'};
let count=0;
async function check(name,method,path,uid,data,allowed,expected){
 const r=await req(method,path,uid,data);
 if(allowed)assert.equal(r.status,200,name+': '+JSON.stringify(r));else assert([401,403].includes(r.status),name+': '+JSON.stringify(r));
 if(expected!==undefined)assert.deepEqual(r.json,expected);
 count++;console.log('PASS '+name);
}
async function rules(r){const result=await req('PUT','/.settings/rules',null,r,true);assert.equal(result.status,200,JSON.stringify(result));}
const baseline={rules:{tercihAtlas:{users:{$uid:{'.read':'auth != null && auth.uid == $uid','.write':'auth != null && auth.uid == $uid'}}}}};
async function reset(){assert.equal((await req('DELETE','/',null,undefined,true)).status,200);}
async function shared(label){
 await check(label+' anonymous root read denied','GET','/',null,undefined,false);
 await check(label+' anonymous UID read denied','GET',pa,null,undefined,false);
 await check(label+' anonymous write denied','PUT',pa+'/state',null,legacy,false);
 await check(label+' authenticated root read denied','GET','/',a,undefined,false);
 await check(label+' authenticated users list denied','GET',p.slice(0,-1),a,undefined,false);
 await check(label+' own profile accepted','PUT',pa+'/profile',a,profile,true);
 await check(label+' own legacy state accepted','PUT',pa+'/state',a,legacy,true);
 await check(label+' own modern state accepted','PUT',pa+'/state',a,modern,true);
 await check(label+' legacy client replaces modern state','PUT',pa+'/state',a,legacy,true);
 await check(label+' own state read accepted','GET',pa+'/state',a,undefined,true,legacy);
 await check(label+' cross-user read denied','GET',pa,b,undefined,false);
 await check(label+' cross-user write denied','PUT',pa+'/state',b,modern,false);
 await check(label+' cross-user delete denied','DELETE',pa,b,undefined,false);
 await check(label+' B own state accepted','PUT',pb+'/state',b,modern,true);
 await check(label+' cross-user multipath denied','PATCH','/',a,{[pa.slice(1)+'/state']:modern,[pb.slice(1)+'/state']:legacy},false);
}
await rules(baseline);await reset();await shared('baseline');
await check('baseline arbitrary child accepted (gap)','PUT',pa+'/other',a,'unbounded content',true);
await check('baseline malformed state accepted (gap)','PUT',pa+'/state',a,{malformed:true},true);
await check('baseline owner delete accepted','DELETE',pa,a,undefined,true);
await check('baseline B unaffected','GET',pb+'/state',b,undefined,true,modern);
await rules(JSON.parse(fs.readFileSync('database.rules.json','utf8')));await reset();await shared('candidate');
await check('candidate arbitrary child denied','PUT',pa+'/other',a,'unbounded content',false);
await check('candidate malformed state denied','PUT',pa+'/state',a,{malformed:true},false);
await check('candidate unknown envelope field denied','PUT',pa+'/state',a,{...legacy,surprise:true},false);
await check('candidate invalid revision denied','PUT',pa+'/state',a,{...legacy,revision:''},false);
await check('candidate invalid count denied','PUT',pa+'/state',a,{...legacy,examCount:-1},false);
await check('candidate whole user overwrite denied','PUT',pa,a,{profile,state:legacy},false);
await check('candidate owner delete accepted','DELETE',pa,a,undefined,true);
await check('candidate deleted owner state gone','GET',pa,a,undefined,true,null);
await check('candidate B unaffected','GET',pb+'/state',b,undefined,true,modern);
console.log('TOTAL PASS '+count);
