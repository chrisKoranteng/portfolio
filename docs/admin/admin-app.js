import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";

const h = React.createElement;
const API = (window.CMS_API_URL || "").replace(/\/$/, "");
const CONTENT_URL = "../content/site.json";
const DRAFT_KEY = "architect-cms-draft-v2";

const EMPTY = {
  schemaVersion: 2,
  profile: { name: "Chris Bram Koranteng", role: "AI/ML Engineer in Training", subtitle: "Computer Science Student", bio: "", location: "Ghana", github: "https://github.com/chrisKoranteng", linkedin: "https://www.linkedin.com/in/chris-bram-k-5343683b8/", email: "" },
  projects: [], skills: [], learningPath: [], experience: [], education: [], certifications: [], articles: []
};

const COLLECTIONS = {
  projects: { label: "Projects", singular: "Project", hint: "Selected work, experiments and case studies.", fields: [
    ["title","Project name","text",true],["category","Category","text",true],["status","Status","text"],["description","Short description","area",true],["challenge","Challenge","area"],["approach","Approach","area"],["result","Outcome / what it demonstrates","area"],["tags","Technology tags","tags"],["links","Project links","links"],["featured","Feature on portfolio","toggle"]
  ]},
  skills: { label: "Skills", singular: "Skill group", hint: "Organise tools and technologies into clear groups.", fields: [
    ["group","Group name","text",true],["items","Skills in this group","lines",true],["note","Context / proficiency note","area"]
  ]},
  learningPath: { label: "Learning path", singular: "Learning stage", hint: "Show what you are studying without overstating mastery.", fields: [
    ["number","Display number","text",true],["title","Stage title","text",true],["description","Description","area",true],["topics","Topics","tags"]
  ]},
  experience: { label: "Experience", singular: "Experience entry", hint: "Work, volunteering, leadership and practical experience.", fields: [
    ["role","Role / position","text",true],["organisation","Organisation","text",true],["period","Period","text"],["location","Location","text"],["description","Description","area"],["highlights","Highlights","lines"],["url","Related link","url"]
  ]},
  education: { label: "Education", singular: "Education entry", hint: "Academic background and relevant study.", fields: [
    ["qualification","Qualification / programme","text",true],["institution","Institution","text",true],["period","Period","text"],["details","Details","area"],["url","Institution or programme link","url"]
  ]},
  certifications: { label: "Certifications", singular: "Certification", hint: "Verified certificates and completed learning programmes.", fields: [
    ["name","Certificate / programme","text",true],["issuer","Issuing organisation","text",true],["date","Issue date","text"],["credential","Credential ID","text"],["url","Verification link","url"]
  ]},
  articles: { label: "Articles", singular: "Article", hint: "Technical notes, write-ups and longer-form thinking.", fields: [
    ["title","Article title","text",true],["excerpt","Summary","area",true],["date","Publication date","text"],["url","Article URL","url"],["tags","Topics","tags"],["status","Visibility","select"]
  ]}
};

const NAV = [
  ["overview","Overview","⌂"],["profile","Profile","◎"],["projects","Projects","▤"],["skills","Skills","✳"],
  ["learningPath","Learning path","⌁"],["experience","Experience","↗"],["education","Education","⌂"],
  ["certifications","Certifications","◇"],["articles","Articles","≡"]
];

const clone = value => JSON.parse(JSON.stringify(value));
const slug = value => String(value || "").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const text = value => String(value == null ? "" : value);
const toLines = value => Array.isArray(value) ? value.join("\n") : text(value);
const parseLines = value => text(value).split("\n").map(x=>x.trim()).filter(Boolean);
const parseTags = value => Array.isArray(value) ? value : text(value).split(",").map(x=>x.trim()).filter(Boolean);
const parseLinks = value => {
  if (Array.isArray(value)) return value;
  return text(value).split("\n").map(line => {
    const parts=line.split("|");
    return {label:(parts.shift() || "Open link").trim(),url:parts.join("|").trim()};
  }).filter(link=>link.url);
};
const safeUrl = value => !value || /^https:\/\/[^\s]+$/i.test(value);

function App() {
  const [data,setData] = useState(null);
  const [active,setActive] = useState("overview");
  const [editor,setEditor] = useState(null);
  const [form,setForm] = useState({});
  const [session,setSession] = useState(null);
  const [password,setPassword] = useState("");
  const [authError,setAuthError] = useState("");
  const [authBusy,setAuthBusy] = useState(false);
  const [serviceReady,setServiceReady] = useState(false);
  const [dirty,setDirty] = useState(false);
  const [busy,setBusy] = useState(false);
  const [preview,setPreview] = useState(false);
  const [search,setSearch] = useState("");
  const [toast,setToast] = useState("");
  const [theme,setTheme] = useState("light");

  useEffect(()=>{
    try { setTheme(localStorage.getItem("architect-theme") || "light"); } catch (_) {}
    fetch(CONTENT_URL,{cache:"no-store"}).then(r=>r.ok?r.json():Promise.reject()).then(remote=>{
      const merged={...clone(EMPTY),...remote,profile:{...EMPTY.profile,...(remote.profile||{})}};
      ["projects","skills","learningPath","experience","education","certifications","articles"].forEach(key=>{
        if(!Array.isArray(merged[key])) merged[key]=[];
      });
      setData(merged);
      try {
        const saved=sessionStorage.getItem(DRAFT_KEY);
        if(saved){setData(JSON.parse(saved));setDirty(true);}
      } catch (_) {}
    }).catch(()=>setData(clone(EMPTY)));
  },[]);

  useEffect(()=>{
    if(!API)return;
    fetch(API+"/health").then(r=>r.ok?r.json():Promise.reject()).then(status=>setServiceReady(Boolean(status.publishingConfigured))).catch(()=>setServiceReady(false));
  },[]);

  useEffect(()=>{
    document.documentElement.dataset.theme=theme;
    try{localStorage.setItem("architect-theme",theme);}catch(_){}
  },[theme]);

  useEffect(()=>{
    if(!session || !API) return;
    let cancelled=false;
    fetch(API+"/api/content",{headers:{Authorization:"Bearer "+session}})
      .then(r=>r.ok?r.json():Promise.reject())
      .then(remote=>{
        if(cancelled)return;
        setData({...clone(EMPTY),...remote.content,profile:{...EMPTY.profile,...(remote.content.profile||{})}});
        setDirty(false);
        sessionStorage.removeItem(DRAFT_KEY);
        notify("Private workspace unlocked.");
      }).catch(()=>{if(!cancelled)notify("Could not load the publishing account. Check the Worker setup.");});
    return()=>{cancelled=true;};
  },[session]);

  function notify(message){setToast(message);window.clearTimeout(notify.timer);notify.timer=window.setTimeout(()=>setToast(""),3200);}
  function saveDraft(next){
    setData(next);setDirty(true);
    try{sessionStorage.setItem(DRAFT_KEY,JSON.stringify(next));}catch(_){notify("Draft could not be saved in this browser.");}
  }
  function openEditor(collection,item){
    const source=item?clone(item):{};
    const schema=COLLECTIONS[collection];
    schema.fields.forEach(([key,,type])=>{
      if(source[key]==null)source[key]=type==="toggle"?false:type==="select"?"Draft":"";
      if(type==="tags")source[key]=toLines(source[key]||[]).replace(/\n/g,", ");
      if(type==="lines")source[key]=toLines(source[key]||[]);
      if(type==="links")source[key]=Array.isArray(source[key])?source[key].map(x=>x.label+" | "+x.url).join("\n"):"";
    });
    setEditor({collection,itemId:item?.id||null});
    setForm(source);
  }
  function closeEditor(){setEditor(null);setForm({});}
  function saveItem(event){
    event.preventDefault();
    const collection=editor.collection;
    const schema=COLLECTIONS[collection];
    const next=clone(data);
    const item={...form};
    schema.fields.forEach(([key,,type])=>{
      if(type==="tags")item[key]=parseTags(item[key]);
      if(type==="lines")item[key]=parseLines(item[key]);
      if(type==="links")item[key]=parseLinks(item[key]);
      if(type==="toggle")item[key]=Boolean(item[key]);
    });
    if(collection==="projects")item.category=text(item.category).trim().toUpperCase();
    const title=item.title||item.name||item.role||item.group||item.qualification||item.organisation||"";
    item.id=editor.itemId || slug(title || item.number || schema.singular);
    if(!item.id)item.id=collection+"-"+Date.now();
    const rows=next[collection]||[];
    const index=rows.findIndex(row=>row.id===item.id);
    if(index>=0)rows[index]=item;else rows.push(item);
    next[collection]=rows;
    saveDraft(next);closeEditor();notify(schema.singular+" draft saved.");
  }
  function deleteItem(collection,id){
    const item=(data[collection]||[]).find(x=>x.id===id);
    if(!item || !window.confirm("Remove this item from the current draft?"))return;
    const next=clone(data);next[collection]=next[collection].filter(x=>x.id!==id);
    saveDraft(next);notify("Item removed from draft.");
  }
  function saveProfile(event){
    event.preventDefault();
    const next=clone(data);next.profile={...next.profile,...form};
    saveDraft(next);setEditor(null);notify("Profile draft saved.");
  }
  async function signIn(event){
    event.preventDefault();
    if(!API||!serviceReady){setAuthError("Password login is not configured yet. Check the Worker setup guide.");return;}
    if(authBusy)return;
    setAuthBusy(true);setAuthError("");
    try{
      const response=await fetch(API+"/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password})});
      const body=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(body.error||"Could not sign in.");
      setPassword("");setSession(body.token);
    }catch(error){setAuthError(error.message||"Sign-in failed. Try again.");}
    finally{setAuthBusy(false);}
  }
  async function publish(){
    if(!API||!serviceReady){notify("Publishing is not configured yet. Check the secure setup guide.");return;}
    if(!session){notify("Enter your admin password to unlock publishing.");return;}
    if(busy)return;
    setBusy(true);
    try{
      const response=await fetch(API+"/api/content",{method:"PUT",headers:{"Content-Type":"application/json","Authorization":"Bearer "+session},body:JSON.stringify(data)});
      if(!response.ok){const body=await response.json().catch(()=>({}));throw new Error(body.error||"Publish failed.");}
      setDirty(false);sessionStorage.removeItem(DRAFT_KEY);notify("Published to GitHub. The portfolio deployment will follow.");
    }catch(error){notify(error.message||"Publish failed. Try again.");}
    finally{setBusy(false);}
  }
  async function signOut(){
    if(session&&API){try{await fetch(API+"/api/session",{method:"DELETE",headers:{Authorization:"Bearer "+session}});}catch(_){}}
    setSession(null);setPassword("");setAuthError("");notify("You have been signed out.");
  }
  function previewDraft(){setPreview(true);}
  function setField(key,value){setForm(current=>({...current,[key]:value}));}
  const counts=useMemo(()=>data?Object.keys(COLLECTIONS).reduce((out,key)=>{out[key]=(data[key]||[]).length;return out;},{}):{},[data]);
  const total=Object.values(counts).reduce((sum,n)=>sum+n,0);

  if(!data)return h("div",{className:"boot-state"},h("span",{className:"boot-mark"},"CBK",h("i",null,".")),h("p",null,"LOADING YOUR WORKSPACE"));

  if(!session)return h("main",{className:"login-screen"},
    h("div",{className:"login-topline"},h("a",{className:"login-wordmark",href:"../","aria-label":"Return to portfolio"},h("span",null,"C"),"BK",h("i",null,".")),h("button",{className:"login-theme",onClick:()=>setTheme(theme==="light"?"dark":"light"),"aria-label":"Toggle colour theme"},theme==="light"?"◐":"☼")),
    h("section",{className:"login-layout"},
      h("div",{className:"login-story"},
        h("p",{className:"login-kicker"},"CBK / PRIVATE WORKSPACE"),
        h("div",{className:"login-emblem","aria-hidden":"true"},h("div",{className:"login-orbit login-orbit-one"}),h("div",{className:"login-orbit login-orbit-two"}),h("span",null,"C",h("b",null,"BK"),h("i",null,"."))),
        h("p",{className:"login-index"},"01 — CONTENT OPERATIONS"),
        h("h1",null,"Your work. ",h("em",null,"Your direction.")),
        h("p",{className:"login-description"},"A quiet space to shape the projects, ideas and experience behind the portfolio. Your private workspace, protected by your password.")
      ),
      h("section",{className:"login-card","aria-labelledby":"login-title"},
        h("div",{className:"login-card-mark"},"CBK",h("i",null,".")),
        h("p",{className:"eyebrow"},"PORTFOLIO STUDIO"),
        h("h2",{id:"login-title"},"Welcome back."),
        h("p",{className:"login-card-copy"},"Enter your private workspace password to continue."),
        h("form",{className:"password-login-form",onSubmit:signIn},
          h("label",{className:"field password-field"},h("span",null,"Workspace password"),h("input",{type:"password",name:"password",autoComplete:"current-password",value:password,onChange:e=>{setPassword(e.target.value);setAuthError("");},required:true,disabled:authBusy,autoFocus:true,placeholder:"Enter your password"})),
          authError?h("p",{className:"login-error","role":"alert"},authError):null,
          h("button",{className:"password-login-button",type:"submit",disabled:authBusy||!serviceReady||!password.trim()},authBusy?"Checking…":"Unlock Portfolio Studio")
        ),
        !serviceReady?h("div",{className:"login-setup-note",role:"status"},h("strong",null,"Secure login needs configuration."),h("span",null,"Set the admin password and a repository-scoped publishing token as Cloudflare Worker secrets."),h("a",{href:"../../CMS-SETUP.md"},"View setup guide ↗")):null,
        h("div",{className:"login-security"},h("span",{className:"login-lock","aria-hidden":"true"},"⌑"),h("p",null,"Your password is verified on the server. It is never stored in this page or sent to GitHub."))
      )
    ),
    h("footer",{className:"login-footer"},h("span",null,"CHRIS BRAM KORANTENG"),h("span",null,"PRIVATE BY DESIGN · BUILT WITH CARE"),h("a",{href:"../"},"RETURN TO PORTFOLIO ↗"))
  );

  function fieldControl(field){
    const [key,label,type,required]=field;
    const value=form[key]??(type==="toggle"?false:"");
    if(type==="toggle")return h("label",{className:"toggle-field",key},h("span",null,label),h("input",{type:"checkbox",checked:Boolean(value),onChange:e=>setField(key,e.target.checked)}),h("i",null));
    if(type==="select")return h("label",{className:"field",key},h("span",null,label),h("select",{value:value||"Draft",onChange:e=>setField(key,e.target.value)},h("option",{value:"Draft"},"Draft"),h("option",{value:"Published"},"Published")));
    if(type==="area"||type==="lines"||type==="links")return h("label",{className:"field field-wide",key},h("span",null,label),h("textarea",{value:text(value),required:!!required,rows:type==="area"?4:3,onChange:e=>setField(key,e.target.value),placeholder:type==="links"?"Label | https://example.com":""}),type==="links"?h("small",null,"One link per line. HTTPS links only."):type==="lines"?h("small",null,"One item per line."):null);
    return h("label",{className:"field",key},h("span",null,label),h("input",{type:type==="url"?"url":"text",value:text(value),required:!!required,onChange:e=>setField(key,e.target.value),placeholder:type==="url"?"https://…":""}));
  }
  function itemCard(collection,item,index){
    const title=item.title||item.name||item.role||item.group||item.qualification||item.organisation||"Untitled";
    const sub=item.description||item.excerpt||item.period||item.issuer||item.institution||(item.items||[]).join(", ");
    return h("article",{className:"content-card",key:item.id||index},
      h("div",{className:"card-index"},String(index+1).padStart(2,"0")),
      h("div",{className:"card-copy"},h("h3",null,title),h("p",null,text(sub).slice(0,180)),h("div",{className:"card-tags"},(item.tags||item.highlights||[]).slice(0,4).map(tag=>h("span",{key:tag},tag)))),
      h("div",{className:"card-actions"},h("button",{className:"quiet-button",onClick:()=>openEditor(collection,item)},"Edit"),h("button",{className:"quiet-button danger",onClick:()=>deleteItem(collection,item.id)},"Remove"))
    );
  }
  function renderCollection(collection){
    const schema=COLLECTIONS[collection];
    const rows=(data[collection]||[]).filter(item=>JSON.stringify(item).toLowerCase().includes(search.toLowerCase()));
    return h(React.Fragment,null,
      h("div",{className:"section-intro"},h("div",null,h("p",{className:"eyebrow"},"CONTENT / "+schema.label.toUpperCase()),h("h2",null,schema.label),h("p",null,schema.hint)),h("button",{className:"primary-button",onClick:()=>openEditor(collection,null)},"＋ Add "+schema.singular.toLowerCase())),
      h("div",{className:"collection-toolbar"},h("label",{className:"search-box"},h("span",null,"⌕"),h("input",{type:"search",placeholder:"Search "+schema.label.toLowerCase()+"…",value:search,onChange:e=>setSearch(e.target.value)}))),
      rows.length?h("div",{className:"content-list"},rows.map((item,index)=>itemCard(collection,item,index))):h("div",{className:"empty-state"},h("span",null,"✳"),h("h3",null,"Nothing here yet."),h("p",null,"Add your first "+schema.singular.toLowerCase()+" to start building this section."),h("button",{className:"secondary-button",onClick:()=>openEditor(collection,null)},"Create first entry"))
    );
  }
  function renderOverview(){
    return h(React.Fragment,null,
      h("div",{className:"welcome-panel"},h("div",null,h("p",{className:"eyebrow"},"YOUR CREATIVE WORKSPACE"),h("h2",null,"Make your next move."),h("p",null,"A single place to shape the work, ideas and experience behind your portfolio.")),h("div",{className:"welcome-mark"},"CBK",h("i",null,"."))),
      h("div",{className:"stat-grid"},
        h("article",{className:"stat-card"},h("span",null,"TOTAL CONTENT"),h("strong",null,total.toString().padStart(2,"0")),h("small",null,"Across all sections")),
        h("article",{className:"stat-card"},h("span",null,"PROJECTS"),h("strong",null,(counts.projects||0).toString().padStart(2,"0")),h("small",null,"Selected work")),
        h("article",{className:"stat-card"},h("span",null,"SKILLS"),h("strong",null,(counts.skills||0).toString().padStart(2,"0")),h("small",null,"Skill groups")),
        h("article",{className:"stat-card"},h("span",null,"DRAFT STATUS"),h("strong",{className:dirty?"status-dirty":""},dirty?"EDITING":"CLEAN"),h("small",null,dirty?"Unsaved local changes":"No pending changes"))
      ),
      h("div",{className:"overview-grid"},
        h("article",{className:"overview-panel"},h("div",{className:"panel-heading"},h("div",null,h("p",{className:"eyebrow"},"RECENT WORK"),h("h3",null,"Project catalogue")),h("button",{className:"text-button",onClick:()=>setActive("projects")},"Manage ↗")),(data.projects||[]).slice(0,3).map((p,i)=>h("div",{className:"mini-row",key:p.id},h("span",null,String(i+1).padStart(2,"0")),h("div",null,h("strong",null,p.title),h("small",null,p.category||"PROJECT")),h("button",{onClick:()=>openEditor("projects",p),"aria-label":"Edit "+p.title},"↗")))),
        h("article",{className:"overview-panel pipeline-panel"},h("p",{className:"eyebrow"},"PUBLISHING WORKFLOW"),h("h3",null,"Draft to live."),h("p",null,"Edit locally, inspect your preview, then publish through the authenticated Worker. Every successful publish is recorded in Git history."),h("div",{className:"pipeline-steps"},h("span",null,"01 EDIT"),h("b",null,"→"),h("span",null,"02 REVIEW"),h("b",null,"→"),h("span",null,"03 PUBLISH")),h("button",{className:"secondary-button",onClick:previewDraft},"Preview current draft"))
      )
    );
  }
  function renderProfile(){
    const p=data.profile||EMPTY.profile;
    return h(React.Fragment,null,h("div",{className:"section-intro"},h("div",null,h("p",{className:"eyebrow"},"IDENTITY / POSITIONING"),h("h2",null,"Profile"),h("p",null,"The introduction and public links associated with your portfolio."))),
      h("form",{className:"editor-card profile-form",onSubmit:saveProfile},
        [["name","Display name"],["role","Professional title"],["subtitle","Additional identity"],["location","Location"],["github","GitHub profile URL"],["linkedin","LinkedIn profile URL"],["email","Public contact email"]].map(([key,label])=>h("label",{className:"field",key},h("span",null,label),h("input",{type:key==="email"?"email":"text",value:form[key]??text(p[key]),onChange:e=>setField(key,e.target.value)}))),
        h("label",{className:"field field-wide"},h("span",null,"Short biography"),h("textarea",{rows:5,value:form.bio??text(p.bio),onChange:e=>setField("bio",e.target.value),placeholder:"A concise introduction for your portfolio."})),
        h("div",{className:"form-actions"},h("button",{type:"button",className:"secondary-button",onClick:()=>{setForm(clone(p));notify("Profile fields loaded.");}},"Reset fields"),h("button",{className:"primary-button",type:"submit"},"Save profile draft"))
      )
    );
  }

  function renderEditor(){
    if(!editor)return null;
    const schema=COLLECTIONS[editor.collection];
    return h("div",{className:"modal-backdrop",onMouseDown:e=>{if(e.target===e.currentTarget)closeEditor();}},
      h("section",{className:"editor-modal",role:"dialog","aria-modal":"true","aria-labelledby":"editor-title"},
        h("header",{className:"modal-heading"},h("div",null,h("p",{className:"eyebrow"},"CONTENT STUDIO"),h("h2",{id:"editor-title"},editor.itemId?"Edit "+schema.singular.toLowerCase():"New "+schema.singular.toLowerCase())),h("button",{className:"icon-button",onClick:closeEditor,"aria-label":"Close editor"},"×")),
        h("form",{onSubmit:saveItem},h("div",{className:"form-grid"},schema.fields.map(fieldControl)),h("div",{className:"form-actions"},h("button",{type:"button",className:"secondary-button",onClick:closeEditor},"Cancel"),h("button",{type:"submit",className:"primary-button"},"Save draft")))
      )
    );
  }
  function renderPreview(){
    if(!preview)return null;
    return h("div",{className:"modal-backdrop",onMouseDown:e=>{if(e.target===e.currentTarget)setPreview(false);}},
      h("section",{className:"preview-modal",role:"dialog","aria-modal":"true","aria-labelledby":"preview-title"},
        h("header",{className:"modal-heading"},h("div",null,h("p",{className:"eyebrow"},"LOCAL DRAFT PREVIEW"),h("h2",{id:"preview-title"},data.profile.name||"Portfolio preview")),h("button",{className:"icon-button",onClick:()=>setPreview(false),"aria-label":"Close preview"},"×")),
        h("p",{className:"preview-role"},[data.profile.role,data.profile.subtitle].filter(Boolean).join(" · ")),
        h("div",{className:"preview-block"},h("h3",null,"Selected projects"),(data.projects||[]).map(p=>h("article",{key:p.id},h("strong",null,p.title),h("p",null,p.description)))),
        h("div",{className:"preview-block"},h("h3",null,"Skills"),(data.skills||[]).map(s=>h("p",{key:s.id},h("strong",null,s.group+": "),(s.items||[]).join(", ")))),
        h("div",{className:"preview-footer"},h("span",null,"This preview uses your local draft. It does not publish changes."),h("button",{className:"primary-button",onClick:()=>setPreview(false)},"Back to editor"))
      )
    );
  }

  const activeTitle=active==="overview"?"Overview":active==="profile"?"Profile":COLLECTIONS[active]?.label||"Workspace";
  return h("div",{className:"cms-shell"},
    h("aside",{className:"cms-sidebar"},
      h("a",{className:"brand",href:"../",title:"Return to portfolio"},h("span",{className:"brand-symbol"},"C",h("b",null,"BK")),h("span",{className:"brand-dot"},"."),h("span",{className:"brand-caption"},"PORTFOLIO STUDIO")),
      h("div",{className:"workspace-tag"},"PERSONAL WORKSPACE",h("span",null,"PRIVATE")),
      h("nav",{className:"side-nav","aria-label":"CMS sections"},NAV.map(([id,label,icon])=>h("button",{key:id,className:"nav-item"+(active===id?" active":""),onClick:()=>{setActive(id);setSearch("");}},h("span",{className:"nav-icon"},icon),label,id!=="overview"&&id!=="profile"?h("small",null,String((data[id]||[]).length).padStart(2,"0")):null))),
      h("div",{className:"sidebar-bottom"},h("div",{className:"connection-state"},h("i",{className:session?"connected":""}),h("div",null,h("strong",null,"PASSWORD SESSION ACTIVE"),h("small",null,"Authenticated private workspace"))),h("a",{href:"../",className:"back-link"},"↗ View live portfolio"))
    ),
    h("main",{className:"cms-main",id:"cms-main"},
      h("header",{className:"topbar"},h("div",{className:"breadcrumb"},"WORKSPACE",h("b",null,"/"),h("strong",null,activeTitle.toUpperCase())),h("div",{className:"topbar-actions"},h("span",{className:"save-state"+(dirty?" is-dirty":"")},dirty?"● DRAFT CHANGES":"✓ ALL CHANGES SAVED"),session?h("button",{className:"text-button",onClick:signOut},"Sign out"):null,h("button",{className:"icon-button theme-toggle",onClick:()=>setTheme(theme==="light"?"dark":"light"),"aria-label":"Toggle colour theme"},theme==="light"?"◐":"☼"))),
      h("section",{className:"workspace-content"},
        h("div",{className:"page-heading"},h("div",null,h("p",{className:"eyebrow"},"YOUR PORTFOLIO / CONTENT OPERATIONS"),h("h1",null,active==="overview"?"Your work, in motion.":activeTitle+"."),h("p",null,active==="overview"?"Shape the story behind your work. Keep every detail intentional.":active==="profile"?"Keep your professional identity accurate and current.":COLLECTIONS[active]?.hint)),h("div",{className:"heading-actions"},h("button",{className:"secondary-button",onClick:previewDraft},"Preview"),h("button",{className:"secondary-button",onClick:()=>{try{sessionStorage.setItem(DRAFT_KEY,JSON.stringify(data));notify("Draft saved in this browser session.");}catch(_){notify("Could not save draft.");}}},"Save draft"),h("button",{className:"primary-button",onClick:publish,disabled:busy},busy?"Publishing…":"Publish ↗"))),
        h("div",{className:"status-strip"},
          h("div",{className:"status-copy"},
            h("i",null),
            h("div",null,
              h("strong",null,API ? (session ? "PASSWORD SESSION ACTIVE" : serviceReady ? "PASSWORD LOGIN READY" : "ADMIN SERVICE NEEDS CONFIGURATION") : "LOCAL PREVIEW MODE"),
              h("small",null,API ? (session ? "Your password-authenticated session can publish validated content." : serviceReady ? "Enter your workspace password to unlock publishing." : "Configure the Worker secrets in CMS-SETUP.md to enable password login.") : "The publishing service URL is not configured.")
            )
          )
        ),
        active==="overview"?renderOverview():active==="profile"?renderProfile():renderCollection(active),
        h("footer",{className:"workspace-footer"},h("span",null,"PORTFOLIO STUDIO",h("b",null," · "),"PORTFOLIO CONTROL SYSTEM"),h("span",null,"ACCESSIBLE BY DESIGN · PRIVATE BY DEFAULT"))
      )
    ),
    renderEditor(),renderPreview(),
    toast?h("div",{className:"toast","role":"status","aria-live":"polite"},toast):null
  );
}

createRoot(document.getElementById("cms-root")).render(h(App));
