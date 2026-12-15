const API = "https://api.github.com";
const CONTENT_PATH = "docs/content/site.json";
const encoder = new TextEncoder();
const ADMIN_ORIGIN = "https://chriskoranteng.github.io";
const MAX_CONTENT_BYTES = 100000;

function json(data,status=200,headers={}) {
  return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers}});
}
function cors(request) {
  const origin=request.headers.get("Origin")||"";
  if(origin!==ADMIN_ORIGIN)return null;
  return {
    "Access-Control-Allow-Origin":ADMIN_ORIGIN,
    "Access-Control-Allow-Methods":"GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers":"Authorization, Content-Type",
    "Access-Control-Max-Age":"86400",
    "Cache-Control":"no-store",
    "Vary":"Origin"
  };
}
function randomToken(bytes=32) {
  const data=new Uint8Array(bytes);crypto.getRandomValues(data);
  return Array.from(data,b=>b.toString(16).padStart(2,"0")).join("");
}
async function digest(value) {
  const hash=await crypto.subtle.digest("SHA-256",encoder.encode(value));
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
}
function configured(env) {
  return Boolean(typeof env.ADMIN_PASSWORD==="string"&&env.ADMIN_PASSWORD.length>=14&&
    env.GITHUB_TOKEN&&env.GITHUB_REPOSITORY==="chrisKoranteng/portfolio"&&env.SESSIONS);
}
function constantTimeEqual(a,b) {
  const left=encoder.encode(String(a)),right=encoder.encode(String(b));
  let diff=left.length^right.length;
  const length=Math.max(left.length,right.length);
  for(let i=0;i<length;i++)diff|=(left[i]||0)^(right[i]||0);
  return diff===0;
}
async function rateLimit(env,key,limit=12,windowSeconds=600) {
  const now=Math.floor(Date.now()/1000);
  const storageKey="rate:"+await digest(key);
  const record=await env.SESSIONS.get(storageKey,"json").catch(()=>null);
  if(record&&record.reset>now&&record.count>=limit)return false;
  const next=record&&record.reset>now?{count:record.count+1,reset:record.reset}:{count:1,reset:now+windowSeconds};
  await env.SESSIONS.put(storageKey,JSON.stringify(next),{expirationTtl:windowSeconds});
  return true;
}
async function github(path,token,init={}) {
  return fetch(API+path,{...init,headers:{
    "Accept":"application/vnd.github+json",
    "Authorization":"Bearer "+token,
    "X-GitHub-Api-Version":"2022-11-28",
    "User-Agent":"Portfolio-Studio",
    ...(init.headers||{})
  }});
}
async function getSession(request,env) {
  const header=request.headers.get("Authorization")||"";
  const token=header.startsWith("Bearer ")?header.slice(7):"";
  if(!token||token.length!==64)return null;
  const key="session:"+await digest(token);
  const raw=await env.SESSIONS.get(key);
  if(!raw)return null;
  let session;
  try{session=JSON.parse(raw)}catch(_){await env.SESSIONS.delete(key);return null}
  if(!session.expiresAt||session.expiresAt<Date.now()){
    await env.SESSIONS.delete(key);return null;
  }
  return {key,token,...session};
}
const isText=(value,max=500,required=false)=>typeof value==="string"&&value.length<=max&&(!required||value.trim().length>0);
const isList=(value,maxItems=40,maxText=300)=>Array.isArray(value)&&value.length<=maxItems&&value.every(item=>isText(item,maxText,true));
const isUrl=value=>value===""||value==null||typeof value==="string"&&/^https:\/\/[^\s]+$/i.test(value);
function validLinks(value){
  return Array.isArray(value)&&value.length<=8&&value.every(link=>link&&isText(link.label,60,true)&&isUrl(link.url)&&Boolean(link.url));
}
function validContent(value){
  if(!value||typeof value!=="object"||Array.isArray(value)||value.schemaVersion!==2)return false;
  if(encoder.encode(JSON.stringify(value)).length>MAX_CONTENT_BYTES)return false;
  const p=value.profile;
  if(!p||!isText(p.name,100,true)||!isText(p.role,120)||!isText(p.subtitle,120)||!isText(p.bio,1200)||
    !isText(p.location,100)||!isUrl(p.github||"")||!isUrl(p.linkedin||"")||!isText(p.email,180))return false;
  const projects=value.projects,skills=value.skills,learning=value.learningPath;
  if(!Array.isArray(projects)||projects.length>40||!Array.isArray(skills)||skills.length>30||
    !Array.isArray(learning)||learning.length>20)return false;
  if(!projects.every(x=>x&&isText(x.id,90,true)&&isText(x.title,90,true)&&isText(x.category,60)&&
    isText(x.status,60)&&isText(x.description,500,true)&&isText(x.challenge||"",700)&&isText(x.approach||"",900)&&
    isText(x.result||"",700)&&isList(x.tags,20,60)&&validLinks(x.links)&&typeof x.featured==="boolean"))return false;
  if(!skills.every(x=>x&&isText(x.id,90,true)&&isText(x.group,80,true)&&isList(x.items,30,70)&&isText(x.note||"",300)))return false;
  if(!learning.every(x=>x&&isText(x.id,90,true)&&isText(x.number,12,true)&&isText(x.title,90,true)&&
    isText(x.description,700,true)&&isList(x.topics||[],20,70)))return false;
  const experience=value.experience,education=value.education,certifications=value.certifications,articles=value.articles;
  if(!Array.isArray(experience)||experience.length>40||!Array.isArray(education)||education.length>20||
    !Array.isArray(certifications)||certifications.length>40||!Array.isArray(articles)||articles.length>40)return false;
  if(!experience.every(x=>x&&isText(x.id,90,true)&&isText(x.role,100,true)&&isText(x.organisation,120,true)&&
    isText(x.period||"",80)&&isText(x.location||"",100)&&isText(x.description||"",900)&&isList(x.highlights||[],20,300)&&isUrl(x.url||"")))return false;
  if(!education.every(x=>x&&isText(x.id,90,true)&&isText(x.qualification,120,true)&&isText(x.institution,160,true)&&
    isText(x.period||"",80)&&isText(x.details||"",700)&&isUrl(x.url||"")))return false;
  if(!certifications.every(x=>x&&isText(x.id,90,true)&&isText(x.name,140,true)&&isText(x.issuer,120,true)&&
    isText(x.date||"",80)&&isText(x.credential||"",100)&&isUrl(x.url||"")))return false;
  if(!articles.every(x=>x&&isText(x.id,90,true)&&isText(x.title,160,true)&&isText(x.excerpt,1000,true)&&
    isText(x.date||"",80)&&isUrl(x.url||"")&&isList(x.tags||[],20,70)&&["Draft","Published"].includes(x.status)))return false;
  return true;
}
function decodeBase64(value){
  const binary=atob(value.replace(/\n/g,""));
  const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
function encodeBase64(value){
  const bytes=encoder.encode(value);
  let binary="";
  for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
  return btoa(binary);
}
async function getGithubContent(env,token){
  const path="/repos/"+env.GITHUB_REPOSITORY+"/contents/"+CONTENT_PATH;
  const response=await github(path,token);
  if(!response.ok)throw new Error("github-read");
  const file=await response.json();
  return {content:JSON.parse(decodeBase64(file.content)),sha:file.sha};
}

export default {
  async fetch(request,env){
    const url=new URL(request.url);
    const origin=request.headers.get("Origin")||"";
    if(request.method==="OPTIONS"){
      const headers=cors(request);
      return headers?new Response(null,{status:204,headers}):new Response(null,{status:403});
    }
    if(url.pathname==="/health"&&request.method==="GET"){const healthHeaders=cors(request);return json({ok:true,service:"portfolio-studio",publishingConfigured:configured(env)},200,healthHeaders||{});}
    if(url.pathname==="/auth/login"&&request.method==="POST"){
      const headers=cors(request);
      if(!headers||origin!==ADMIN_ORIGIN)return json({error:"Origin not allowed."},403);
      if(!configured(env))return json({error:"Admin authentication and publishing are not configured yet."},503,headers);
      const ip=request.headers.get("CF-Connecting-IP")||"unknown";
      if(!await rateLimit(env,"password-login:"+ip,5,900))return json({error:"Too many attempts. Try again in 15 minutes."},429,headers);
      let raw,body;
      try{raw=await request.text();}catch(_){return json({error:"Invalid request."},400,headers);}
      if(encoder.encode(raw).length>4096)return json({error:"Request is too large."},413,headers);
      try{body=JSON.parse(raw);}catch(_){return json({error:"Invalid request."},400,headers);}
      if(!body||typeof body.password!=="string"||body.password.length>1024||!constantTimeEqual(body.password,env.ADMIN_PASSWORD))
        return json({error:"That password is not correct."},401,headers);
      const token=randomToken(32),key="session:"+await digest(token);
      await env.SESSIONS.put(key,JSON.stringify({expiresAt:Date.now()+28800000}),{expirationTtl:28800});
      return json({authenticated:true,token,expiresIn:28800},200,headers);
    }
    if(url.pathname.startsWith("/api/")){
      const headers=cors(request);
      if(!headers||origin!==ADMIN_ORIGIN)return json({error:"Origin not allowed."},403);
      if(!["GET","PUT","DELETE"].includes(request.method))return json({error:"Method not allowed."},405,headers);
      const session=await getSession(request,env);
      if(!session)return json({error:"Sign-in required."},401,headers);
      if(url.pathname==="/api/session"&&request.method==="GET")return json({authenticated:true},200,headers);
      if(url.pathname==="/api/session"&&request.method==="DELETE"){
        await env.SESSIONS.delete(session.key);
        return json({signedOut:true},200,headers);
      }
      if(url.pathname==="/api/content"&&request.method==="GET"){
        try{return json(await getGithubContent(env,env.GITHUB_TOKEN),200,headers);}
        catch(_){return json({error:"Could not load portfolio content."},502,headers);}
      }
      if(url.pathname==="/api/content"&&request.method==="PUT"){
        const size=Number(request.headers.get("Content-Length")||0);
        if(size>MAX_CONTENT_BYTES)return json({error:"Content is too large."},413,headers);
        if(!await rateLimit(env,"publish:"+session.key,8,600))return json({error:"Publishing rate limit reached. Try again later."},429,headers);
        let content;
        try{content=await request.json();}catch(_){return json({error:"Invalid JSON."},400,headers);}
        if(!validContent(content))return json({error:"Content failed validation."},422,headers);
        try{
          const current=await getGithubContent(env,env.GITHUB_TOKEN);
          const path="/repos/"+env.GITHUB_REPOSITORY+"/contents/"+CONTENT_PATH;
          const encoded=encodeBase64(JSON.stringify(content,null,2)+"\n");
          const saved=await github(path,env.GITHUB_TOKEN,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({
            message:"Publish portfolio content from Portfolio Studio",
            content:encoded,
            sha:current.sha,
            branch:env.GITHUB_BRANCH||"main"
          })});
          if(!saved.ok)return json({error:"GitHub rejected the publish operation. Refresh the content and try again."},409,headers);
          return json({published:true},200,headers);
        }catch(_){return json({error:"Publishing failed. Check the connection and try again."},502,headers);}
      }
      return json({error:"Not found."},404,headers);
    }
    return new Response("Not found.",{status:404,headers:{"Cache-Control":"no-store"}});
  }
};