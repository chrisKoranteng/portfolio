const API = "https://api.github.com";
const CONTENT_PATH = "docs/content/site.json";
const encoder = new TextEncoder();

function cors(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = new URL(env.ADMIN_RETURN_URL).origin;
  if (origin !== allowed) return {};
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
function json(data, status=200, headers={}) {
  return new Response(JSON.stringify(data), {status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
}
function randomToken(bytes=32) {
  const data=new Uint8Array(bytes); crypto.getRandomValues(data);
  return Array.from(data,b=>b.toString(16).padStart(2,"0")).join("");
}
async function digest(value) {
  const hash=await crypto.subtle.digest("SHA-256",encoder.encode(value));
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
}
async function github(path, token, init={}) {
  return fetch(API+path,{...init,headers:{
    "Accept":"application/vnd.github+json","Authorization":"Bearer "+token,
    "X-GitHub-Api-Version":"2022-11-28","User-Agent":"Portfolio-Control-System",
    ...(init.headers||{})
  }});
}
async function getSession(request,env) {
  const header=request.headers.get("Authorization")||"";
  const token=header.startsWith("Bearer ")?header.slice(7):"";
  if(!token||token.length<40)return null;
  const key="session:"+await digest(token);
  const raw=await env.SESSIONS.get(key);
  if(!raw)return null;
  return {key,...JSON.parse(raw)};
}
function validContent(value) {
  if(!value||typeof value!=="object"||!Array.isArray(value.projects)||value.projects.length>40)return false;
  if(JSON.stringify(value).length>90000)return false;
  return value.projects.every(p=>p&&typeof p.id==="string"&&typeof p.title==="string"&&p.title.length<=90&&
    typeof p.description==="string"&&p.description.length<=500&&Array.isArray(p.tags)&&Array.isArray(p.links)&&
    p.links.length<=8&&p.links.every(l=>l&&typeof l.label==="string"&&typeof l.url==="string"&&/^https:\/\//i.test(l.url)));
}
export default {
 async fetch(request,env) {
  const url=new URL(request.url);
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:cors(request,env)});
  if(url.pathname==="/auth/login"&&request.method==="GET") {
    const state=randomToken(24);
    await env.SESSIONS.put("oauth:"+state,JSON.stringify({created:Date.now()}),{expirationTtl:600});
    const target=new URL("https://github.com/login/oauth/authorize");
    target.searchParams.set("client_id",env.GITHUB_CLIENT_ID);
    target.searchParams.set("redirect_uri",env.GITHUB_CALLBACK_URL);
    target.searchParams.set("scope","public_repo");
    target.searchParams.set("state",state);
    return Response.redirect(target.toString(),302);
  }
  if(url.pathname==="/auth/callback"&&request.method==="GET") {
    const code=url.searchParams.get("code"),state=url.searchParams.get("state");
    if(!code||!state||!await env.SESSIONS.get("oauth:"+state))return new Response("Invalid or expired sign-in request.",{status:400});
    await env.SESSIONS.delete("oauth:"+state);
    const tokenResponse=await fetch("https://github.com/login/oauth/access_token",{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/json"},body:JSON.stringify({client_id:env.GITHUB_CLIENT_ID,client_secret:env.GITHUB_CLIENT_SECRET,code,redirect_uri:env.GITHUB_CALLBACK_URL})});
    const tokenData=await tokenResponse.json();
    if(!tokenData.access_token)return new Response("GitHub sign-in failed.",{status:401});
    const userResponse=await github("/user",tokenData.access_token);
    if(!userResponse.ok)return new Response("Could not verify GitHub identity.",{status:401});
    const user=await userResponse.json();
    if((user.login||"").toLowerCase()!==(env.ADMIN_GITHUB_LOGIN||"").toLowerCase())return new Response("This GitHub account is not authorised.",{status:403});
    const session=randomToken(32),key="session:"+await digest(session);
    await env.SESSIONS.put(key,JSON.stringify({accessToken:tokenData.access_token,login:user.login}),{expirationTtl:28800});
    return Response.redirect(env.ADMIN_RETURN_URL+"#session="+session,302);
  }
  if(url.pathname.startsWith("/api/")) {
    const headers=cors(request,env);
    if(!headers["Access-Control-Allow-Origin"])return json({error:"Origin not allowed."},403);
    const session=await getSession(request,env);
    if(!session)return json({error:"Sign-in required."},401,headers);
    if(url.pathname==="/api/session"&&request.method==="GET")return json({login:session.login},200,headers);
    if(url.pathname==="/api/content"&&request.method==="GET") {
      const response=await github("/repos/"+env.GITHUB_REPOSITORY+"/contents/"+CONTENT_PATH,session.accessToken);
      if(!response.ok)return json({error:"Could not load portfolio content."},502,headers);
      const file=await response.json();
      const bytes=Uint8Array.from(atob(file.content.replace(/\n/g,"")),c=>c.charCodeAt(0));
      return json({content:JSON.parse(new TextDecoder().decode(bytes)),sha:file.sha},200,headers);
    }
    if(url.pathname==="/api/content"&&request.method==="PUT") {
      let content;
      try{content=await request.json()}catch(_){return json({error:"Invalid JSON."},400,headers)}
      if(!validContent(content))return json({error:"Content failed validation."},422,headers);
      const current=await github("/repos/"+env.GITHUB_REPOSITORY+"/contents/"+CONTENT_PATH,session.accessToken);
      if(!current.ok)return json({error:"Could not read current content."},502,headers);
      const file=await current.json();
      const encoded=btoa(String.fromCharCode(...encoder.encode(JSON.stringify(content,null,2)+"\n")));
      const saved=await github("/repos/"+env.GITHUB_REPOSITORY+"/contents/"+CONTENT_PATH,session.accessToken,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:"Update portfolio content from Architect CMS",content:encoded,sha:file.sha,branch:env.GITHUB_BRANCH||"main"})});
      if(!saved.ok)return json({error:"GitHub rejected the publish operation."},502,headers);
      return json({published:true},200,headers);
    }
  }
  return new Response("Not found.",{status:404});
 }
};