import React,{useEffect,useRef}from"react";
import*as THREE from"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export function HeroScene({onReveal=()=>{}}){
 const ref=useRef(null),revealRef=useRef(onReveal);revealRef.current=onReveal;
 useEffect(()=>{
  const host=ref.current;if(!host)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small=matchMedia("(max-width: 700px)").matches;
  let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:!small,powerPreference:"high-performance"})}
  catch(e){host.classList.add("scene-fallback");return}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,small?1.1:1.5));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(48,1,.1,80);camera.position.set(0,0,small?9.4:8.6);
  scene.add(new THREE.AmbientLight(0xdcecff,1.2));
  const key=new THREE.PointLight(0x70e5ff,100,24);key.position.set(3,4,5);scene.add(key);
  const rim=new THREE.PointLight(0x8c7cff,60,22);rim.position.set(-4,-2,-4);scene.add(rim);
  const goldLight=new THREE.PointLight(0x35b8d7,32,18);goldLight.position.set(0,-4,2);scene.add(goldLight);

  const orb=new THREE.Group();scene.add(orb);
  const count=small?54:86,radius=2.45;
  const points=[];
  const nodeGeo=new THREE.SphereGeometry(1,small?10:14,small?8:12);
  const materials=[
   new THREE.MeshPhysicalMaterial({color:0x48d4ed,emissive:0x075b7c,emissiveIntensity:.7,metalness:.72,roughness:.2,clearcoat:1}),
   new THREE.MeshPhysicalMaterial({color:0xc7d9ff,emissive:0x374a9c,emissiveIntensity:.58,metalness:.64,roughness:.19,clearcoat:1}),
   new THREE.MeshPhysicalMaterial({color:0x9b8cff,emissive:0x392c91,emissiveIntensity:.68,metalness:.62,roughness:.23})
  ];
  for(let i=0;i<count;i++){
   const y=1-(i/(count-1))*2,ring=Math.sqrt(1-y*y),angle=i*Math.PI*(3-Math.sqrt(5));
   const p=new THREE.Vector3(Math.cos(angle)*ring*radius,y*radius,Math.sin(angle)*ring*radius);
   const mesh=new THREE.Mesh(nodeGeo,materials[i%3]);mesh.position.copy(p);
   const size=(i%7===0?.105:.073);mesh.scale.setScalar(size);mesh.userData.phase=i*.47;
   orb.add(mesh);points.push({mesh,p});
  }
  const edgeData=[],pairs=[];
  for(let i=0;i<count;i++){
   const nearest=[];
   for(let j=i+1;j<count;j++){const d=points[i].p.distanceTo(points[j].p);if(d<1.08)nearest.push({j,d})}
   nearest.sort((a,b)=>a.d-b.d);
   nearest.slice(0,5).forEach(({j})=>{const a=points[i].p,b=points[j].p;edgeData.push(a.x,a.y,a.z,b.x,b.y,b.z);pairs.push([a,b])});
  }
  const edgeGeo=new THREE.BufferGeometry();edgeGeo.setAttribute("position",new THREE.Float32BufferAttribute(edgeData,3));
  const edgeMat=new THREE.LineBasicMaterial({color:0x52cce8,transparent:true,opacity:.3});
  const edges=new THREE.LineSegments(edgeGeo,edgeMat);orb.add(edges);
  const innerCore=new THREE.Mesh(new THREE.IcosahedronGeometry(.62,2),new THREE.MeshPhysicalMaterial({color:0x6d82d8,emissive:0x283d91,emissiveIntensity:.28,metalness:.7,roughness:.27,wireframe:true,transparent:true,opacity:.4}));
  orb.add(innerCore);
  const signalGeo=new THREE.SphereGeometry(1,8,6),signalMat=new THREE.MeshBasicMaterial({color:0xc8f7ff});
  const signals=[];
  for(let i=0;i<(small?14:24);i++){const pair=pairs[(i*13)%pairs.length],dot=new THREE.Mesh(signalGeo,signalMat);dot.scale.setScalar(.035+(i%3)*.008);orb.add(dot);signals.push({dot,a:pair[0],b:pair[1],phase:i/(small?14:24)})}

  const dustN=small?55:110,dustPos=new Float32Array(dustN*3);
  for(let i=0;i<dustN;i++){const a=i*2.39996,r=3.1+(i%dustN)/dustN*1.5;dustPos[i*3]=Math.cos(a)*r;dustPos[i*3+1]=Math.sin(a)*r*.8;dustPos[i*3+2]=Math.sin(i*1.7)*1.6}
  const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute("position",new THREE.BufferAttribute(dustPos,3));
  const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0x8d83f1,size:.02,transparent:true,opacity:.55}));scene.add(dust);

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
   renderer.render(scene,camera);frame++;
  };
  const loop=()=>{if(document.hidden||!visible){raf=0;return}render(performance.now());raf=requestAnimationFrame(loop)};
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!document.hidden&&!raf)loop();else if(!visible&&raf){cancelAnimationFrame(raf);raf=0}});
  observer.observe(host);const visibility=()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else if(!document.hidden&&visible&&!raf)loop()};
  document.addEventListener("visibilitychange",visibility);loop();
  return()=>{window.removeEventListener("cbk-network-reset",onReset);renderer.domElement.removeEventListener("pointerdown",click);renderer.domElement.removeEventListener("pointermove",hover);host.removeEventListener("keydown",keyEnter);host.removeEventListener("pointermove",move);cancelAnimationFrame(raf);observer.disconnect();document.removeEventListener("visibilitychange",visibility);ro.disconnect();renderer.dispose();nodeGeo.dispose();edgeGeo.dispose();edgeMat.dispose();signalGeo.dispose();signalMat.dispose();dustGeo.dispose();materials.forEach(m=>m.dispose());innerCore.geometry.dispose();innerCore.material.dispose();hitArea.geometry.dispose();hitArea.material.dispose();host.replaceChildren()};
 },[]);
 return React.createElement("div",{ref,className:"scene-host",role:"button",tabIndex:0,"aria-label":"Enter the three-dimensional neural orb"});
}
