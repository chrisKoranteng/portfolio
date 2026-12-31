import React,{useEffect,useRef}from"react";

export function HeroScene({onReveal=()=>{}}){
 const ref=useRef(null),revealRef=useRef(onReveal);revealRef.current=onReveal;
 useEffect(()=>{
  const host=ref.current;if(!host)return;
  let cancelled=false,disposeScene=null,readySent=false;
  const signalReady=()=>{if(readySent)return;readySent=true;window.__cbkSceneReady=true;window.dispatchEvent(new Event("cbk-scene-ready"))};
  const showFallback=(reason)=>{
   if(cancelled)return;
   host.classList.add("scene-fallback");
   host.setAttribute("data-scene-error",reason);
   host.setAttribute("aria-label","Enter the neural network");
   host.innerHTML='<div class="orb-fallback" aria-hidden="true"><svg class="fallback-network" viewBox="0 0 520 440" role="presentation"><g class="fallback-links"><path d="M260 220L145 95 83 174 170 250 104 330 220 355 260 220 365 92 445 170 350 245 420 330 300 370 260 220M145 95L260 220 365 92M83 174L170 250 350 245 445 170M104 330L170 250 220 355 350 245 420 330M145 95L350 245M83 174L365 92M104 330L445 170M220 355L365 92M300 370L170 250"/></g><g class="fallback-nodes"><circle cx="260" cy="220" r="11"/><circle cx="145" cy="95" r="7"/><circle cx="83" cy="174" r="6"/><circle cx="170" cy="250" r="8"/><circle cx="104" cy="330" r="6"/><circle cx="220" cy="355" r="7"/><circle cx="365" cy="92" r="8"/><circle cx="445" cy="170" r="6"/><circle cx="350" cy="245" r="8"/><circle cx="420" cy="330" r="7"/><circle cx="300" cy="370" r="5"/></g></svg><div class="orb-fallback-core"></div><span>NEURAL NETWORK</span></div>';
   const activate=event=>{
    if(event.type==="keydown"&&event.key!=="Enter"&&event.key!==" ")return;
    if(event.type==="keydown")event.preventDefault();
    if(host.classList.contains("is-fallback-revealed"))return;
    host.classList.add("is-fallback-revealed");
    host.setAttribute("aria-pressed","true");
    revealRef.current(true);
   };
   const reset=()=>{
    host.classList.remove("is-fallback-revealed");
    host.setAttribute("aria-pressed","false");
    revealRef.current(false);
   };
   host.addEventListener("click",activate);
   host.addEventListener("keydown",activate);
   window.addEventListener("cbk-network-reset",reset);
   disposeScene=()=>{
    host.removeEventListener("click",activate);
    host.removeEventListener("keydown",activate);
    window.removeEventListener("cbk-network-reset",reset);
   };
   signalReady();
  };
  (async()=>{
  let THREE;
  try{THREE=await import("https://esm.sh/three@0.170.0");}
  catch(error){showFallback("module-load");return;}
  if(cancelled)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small=matchMedia("(max-width: 700px)").matches;
  let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:!small,powerPreference:"high-performance"})}
  catch(e){showFallback("webgl-unavailable");return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,small?1.1:1.5));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(48,1,.1,80);camera.position.set(0,0,small?9.4:8.6);
  const ambient=new THREE.AmbientLight(0xf2e4d5,1.15);scene.add(ambient);
  const key=new THREE.PointLight(0xc58e68,95,24);key.position.set(3,4,5);scene.add(key);
  const rim=new THREE.PointLight(0x728d83,54,22);rim.position.set(-4,-2,-4);scene.add(rim);
  const goldLight=new THREE.PointLight(0xe2bd91,30,18);goldLight.position.set(0,-4,2);scene.add(goldLight);

  const orb=new THREE.Group();scene.add(orb);
  const count=small?48:76;
  const points=[];
  const nodeGeo=new THREE.SphereGeometry(1,small?10:14,small?8:12);
  const materials=[
   new THREE.MeshPhysicalMaterial({color:0xb77e5f,emissive:0x633c31,emissiveIntensity:.48,metalness:.62,roughness:.23,clearcoat:1}),
   new THREE.MeshPhysicalMaterial({color:0xe2c7a8,emissive:0x8e674d,emissiveIntensity:.36,metalness:.55,roughness:.2,clearcoat:1}),
   new THREE.MeshPhysicalMaterial({color:0x82978a,emissive:0x3e5b50,emissiveIntensity:.42,metalness:.58,roughness:.24})
  ];
  const clusters=[new THREE.Vector3(-1.55,1.05,.35),new THREE.Vector3(1.45,1.15,-.45),new THREE.Vector3(-1.7,-.85,-.55),new THREE.Vector3(1.55,-1.05,.5),new THREE.Vector3(.05,.05,1.35),new THREE.Vector3(-.1,.05,-1.45)];
  let seed=731;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<count;i++){
   const centre=clusters[i%clusters.length],spread=.48+(i%4)*.055;
   const p=new THREE.Vector3(centre.x+(random()-.5)*spread*2,centre.y+(random()-.5)*spread*2,centre.z+(random()-.5)*spread*2);
   const mesh=new THREE.Mesh(nodeGeo,materials[i%3]);mesh.position.copy(p);
   const size=(i%8===0?.12:.085);mesh.scale.setScalar(size);mesh.userData.phase=i*.47;
   orb.add(mesh);points.push({mesh,p});
  }
  const edgeData=[],pairs=[],connected=new Set();
  for(let i=0;i<count;i++){
   const nearest=[];
   for(let j=0;j<count;j++){if(i===j)continue;const d=points[i].p.distanceTo(points[j].p);nearest.push({j,d})}
   nearest.sort((a,b)=>a.d-b.d);
   nearest.slice(0,2).forEach(({j})=>{
    const key=i<j?i+":"+j:j+":"+i;if(connected.has(key))return;connected.add(key);
    const a=points[i].p,b=points[j].p;edgeData.push(a.x,a.y,a.z,b.x,b.y,b.z);pairs.push([a,b]);
   });
  }
  const edgeGeo=new THREE.BufferGeometry();edgeGeo.setAttribute("position",new THREE.Float32BufferAttribute(edgeData,3));
  const edgeMat=new THREE.LineBasicMaterial({color:0xb88768,transparent:true,opacity:small?.72:.55});
  const edges=new THREE.LineSegments(edgeGeo,edgeMat);orb.add(edges);
  const innerCore=new THREE.Mesh(new THREE.IcosahedronGeometry(.48,1),new THREE.MeshPhysicalMaterial({color:0x9a745e,emissive:0x563b34,emissiveIntensity:.24,metalness:.45,roughness:.42,transparent:true,opacity:.7}));
  orb.add(innerCore);
  const signalGeo=new THREE.SphereGeometry(1,8,6),signalMat=new THREE.MeshBasicMaterial({color:0xf1d8b6});
  const signals=[];
  for(let i=0;i<(small?14:24);i++){const pair=pairs[(i*13)%pairs.length],dot=new THREE.Mesh(signalGeo,signalMat);dot.scale.setScalar(.035+(i%3)*.008);orb.add(dot);signals.push({dot,a:pair[0],b:pair[1],phase:i/(small?14:24)})}

  const dustN=small?55:110,dustPos=new Float32Array(dustN*3);
  for(let i=0;i<dustN;i++){const a=i*2.39996,r=3.1+(i%dustN)/dustN*1.5;dustPos[i*3]=Math.cos(a)*r;dustPos[i*3+1]=Math.sin(a)*r*.8;dustPos[i*3+2]=Math.sin(i*1.7)*1.6}
  const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute("position",new THREE.BufferAttribute(dustPos,3));
  const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xb68c72,size:.022,transparent:true,opacity:.62}));scene.add(dust);

  const applyTheme=()=>{
   const dark=document.documentElement.dataset.theme==="dark";
   const colors=dark?{nodes:[0x79a9d8,0xb2c8e4,0x8d9fca],emissive:[0x183d6b,0x334f78,0x333b72],edge:0x729dca,core:0x6d8fc4,coreGlow:0x243d70,signal:0xd7e8ff,dust:0x688fbd,key:0x5d8ec4,rim:0x9a86c9,ambient:0xc6d8ef}:{nodes:[0xb77e5f,0xe2c7a8,0x82978a],emissive:[0x633c31,0x8e674d,0x3e5b50],edge:0xb88768,core:0x9a745e,coreGlow:0x563b34,signal:0xf1d8b6,dust:0xb68c72,key:0xc58e68,rim:0x728d83,ambient:0xf2e4d5};
   materials.forEach((m,i)=>{m.color.setHex(colors.nodes[i]);m.emissive.setHex(colors.emissive[i])});
   edgeMat.color.setHex(colors.edge);innerCore.material.color.setHex(colors.core);innerCore.material.emissive.setHex(colors.coreGlow);signalMat.color.setHex(colors.signal);dust.material.color.setHex(colors.dust);key.color.setHex(colors.key);rim.color.setHex(colors.rim);ambient.color.setHex(colors.ambient);
  };
  applyTheme();
  const themeObserver=new MutationObserver(applyTheme);themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  const hitArea=new THREE.Mesh(new THREE.SphereGeometry(2.78,24,18),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));orb.add(hitArea);
  host.appendChild(renderer.domElement);renderer.domElement.className="scene-canvas";
  const raycaster=new THREE.Raycaster(),ndc=new THREE.Vector2();
  let entering=false,revealed=false,enterStart=0,frame=0,raf=0,visible=true;
  const cameraStart=small?9.4:8.6;
  const click=e=>{
   if(entering||revealed)return;
   const rect=renderer.domElement.getBoundingClientRect();ndc.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
   raycaster.setFromCamera(ndc,camera);
   if(raycaster.intersectObject(hitArea,true).length){entering=true;enterStart=performance.now();host.classList.add("is-entering");renderer.domElement.style.cursor="grabbing"}
  };
  const hover=e=>{
   if(entering||revealed)return;
   const rect=renderer.domElement.getBoundingClientRect();ndc.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
   raycaster.setFromCamera(ndc,camera);renderer.domElement.style.cursor=raycaster.intersectObject(hitArea,true).length?"pointer":"grab";
  };
  const keyEnter=e=>{if((e.key==="Enter"||e.key===" ")&&!entering&&!revealed){e.preventDefault();entering=true;enterStart=performance.now();host.classList.add("is-entering")}};
  renderer.domElement.addEventListener("pointerdown",click);renderer.domElement.addEventListener("pointermove",hover);host.addEventListener("keydown",keyEnter);
  const reset=()=>{entering=false;revealed=false;host.classList.remove("is-entering","is-revealed");camera.position.set(0,0,cameraStart);camera.lookAt(0,0,0);renderer.domElement.style.cursor="grab";revealRef.current(false)};
  const onReset=()=>reset();window.addEventListener("cbk-network-reset",onReset);
  const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=entering||revealed?camera.position.z:(w<480?9.4:8.6);camera.updateProjectionMatrix()};
  const ro=new ResizeObserver(resize);ro.observe(host);resize();
  let pointerX=0,pointerY=0;
  const move=e=>{const r=host.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width-.5;pointerY=(e.clientY-r.top)/r.height-.5};
  if(!small&&!reduced)host.addEventListener("pointermove",move,{passive:true});
  const render=now=>{
   const t=now*.001;
   if(!entering&&!revealed){orb.rotation.y=t*.12+pointerX*.16;orb.rotation.x=Math.sin(t*.24)*.035-pointerY*.1;orb.scale.setScalar(1+Math.sin(t*1.3)*.012)}
   points.forEach(({mesh},i)=>{mesh.scale.setScalar((i%7===0?.105:.073)*(1+Math.sin(t*2.1+mesh.userData.phase)*.13));mesh.material.emissiveIntensity=.48+(.25*(.5+.5*Math.sin(t*2+mesh.userData.phase)))});
   signals.forEach(({dot,a,b,phase})=>dot.position.lerpVectors(a,b,(t*.19+phase)%1));
   innerCore.rotation.x=t*.16;innerCore.rotation.y=-t*.21;dust.rotation.y=t*.018;
   if(entering){
    const p=Math.min(1,(now-enterStart)/(reduced?80:2800)),ease=p*p*(3-2*p);
    camera.position.set(0,0,cameraStart+(1.05-cameraStart)*ease);
    camera.lookAt(0,0,0);
    orb.rotation.y*=.992;
    if(p>=1){entering=false;revealed=true;host.classList.remove("is-entering");host.classList.add("is-revealed");revealRef.current(true)}
   }else if(revealed){camera.position.z=1.05;camera.lookAt(0,0,0)}
   renderer.render(scene,camera);if(!readySent)signalReady();frame++;
  };
  const loop=()=>{if(document.hidden||!visible){raf=0;return}render(performance.now());raf=requestAnimationFrame(loop)};
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!document.hidden&&!raf)loop();else if(!visible&&raf){cancelAnimationFrame(raf);raf=0}});
  observer.observe(host);const visibility=()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else if(!document.hidden&&visible&&!raf)loop()};
  document.addEventListener("visibilitychange",visibility);loop();
  disposeScene=()=>{themeObserver.disconnect();window.removeEventListener("cbk-network-reset",onReset);renderer.domElement.removeEventListener("pointerdown",click);renderer.domElement.removeEventListener("pointermove",hover);host.removeEventListener("keydown",keyEnter);host.removeEventListener("pointermove",move);cancelAnimationFrame(raf);observer.disconnect();document.removeEventListener("visibilitychange",visibility);ro.disconnect();renderer.dispose();nodeGeo.dispose();edgeGeo.dispose();edgeMat.dispose();signalGeo.dispose();signalMat.dispose();dustGeo.dispose();materials.forEach(m=>m.dispose());innerCore.geometry.dispose();innerCore.material.dispose();hitArea.geometry.dispose();hitArea.material.dispose();host.replaceChildren()};
  })();
  return()=>{cancelled=true;disposeScene?.();host.replaceChildren()};
 },[]);
 return React.createElement("div",{ref,className:"scene-host",role:"button",tabIndex:0,"aria-label":"Enter the three-dimensional neural orb","aria-pressed":false});
}
