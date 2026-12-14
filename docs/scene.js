import React,{useEffect,useRef}from"react";
import*as THREE from"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export function HeroScene(){
 const ref=useRef(null);
 useEffect(()=>{
  const host=ref.current;if(!host)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small=matchMedia("(max-width: 700px)").matches;
  let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:!small,powerPreference:"high-performance"})}
  catch(e){host.classList.add("scene-fallback");return}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,small?1.15:1.6));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(34,1,.1,60);
  camera.position.set(0,0,8.4);
  const world=new THREE.Group();scene.add(world);
  scene.add(new THREE.AmbientLight(0xf5e8d4,1.05));
  const key=new THREE.PointLight(0xffd99a,105,24);key.position.set(3.5,4,5);scene.add(key);
  const rim=new THREE.PointLight(0x6f827c,48,20);rim.position.set(-4,-2,-3);scene.add(rim);
  const warm=new THREE.PointLight(0xb27c42,34,18);warm.position.set(0,-4,2);scene.add(warm);
  const gold=new THREE.MeshPhysicalMaterial({color:0xc99b55,metalness:.94,roughness:.17,clearcoat:1,clearcoatRoughness:.12});
  const pale=new THREE.MeshStandardMaterial({color:0xf0d9ae,metalness:.9,roughness:.2});
  const dark=new THREE.MeshStandardMaterial({color:0x394a46,metalness:.78,roughness:.28,transparent:true,opacity:.8});
  const sculpture=new THREE.Group();world.add(sculpture);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.02,3),gold);sculpture.add(core);
  const inner=new THREE.Mesh(new THREE.IcosahedronGeometry(.73,2),dark);sculpture.add(inner);
  const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.11,1),new THREE.MeshBasicMaterial({color:0xffe4b2,wireframe:true,transparent:true,opacity:.15}));sculpture.add(wire);
  const rings=[];
  [{r:1.62,rot:[.9,.1,.4]},{r:1.92,rot:[.2,1,-.6]},{r:1.39,rot:[1.4,.6,.1]}].forEach((s,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(s.r,.012,10,220),i===1?gold:pale);m.rotation.set(...s.rot);sculpture.add(m);rings.push(m)});
  const satellites=[];
  [[2,.1,.2,.11],[-1.5,1,.3,.08],[.6,-1.8,-.5,.09],[-.8,-1.4,.7,.06]].forEach(([x,y,z,r],i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),i%2?pale:gold);m.position.set(x,y,z);m.userData.baseY=y;sculpture.add(m);satellites.push(m)});
  const count=small?72:180,positions=new Float32Array(count*3);
  for(let i=0;i<count;i++){const r=2.35+Math.random()*2.3,t=Math.random()*Math.PI*2,p=Math.acos(2*Math.random()-1);positions[i*3]=r*Math.sin(p)*Math.cos(t);positions[i*3+1]=r*Math.cos(p);positions[i*3+2]=r*Math.sin(p)*Math.sin(t)}
  const particleGeo=new THREE.BufferGeometry();particleGeo.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const particles=new THREE.Points(particleGeo,new THREE.PointsMaterial({color:0xb88a4e,size:.018,transparent:true,opacity:.68}));world.add(particles);
  host.appendChild(renderer.domElement);renderer.domElement.className="scene-canvas";
  const pointer={x:0,y:0},target={x:0,y:0};let scrollTarget=0,scrollCurrent=0,frame=0,raf=0,visible=true;
  const move=e=>{const r=host.getBoundingClientRect();target.x=(e.clientX-r.left)/r.width-.5;target.y=(e.clientY-r.top)/r.height-.5};
  const leave=()=>{target.x=0;target.y=0};
  if(!small&&!reduced){host.addEventListener("pointermove",move,{passive:true});host.addEventListener("pointerleave",leave,{passive:true})}
  const onScroll=()=>{const rect=host.getBoundingClientRect();const travel=Math.max(1,window.innerHeight*1.45);scrollTarget=THREE.MathUtils.clamp(-rect.top/travel,0,1)};
  window.addEventListener("scroll",onScroll,{passive:true});onScroll();
  const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w<480?9.2:8.4;camera.updateProjectionMatrix()};
  const ro=new ResizeObserver(resize);ro.observe(host);resize();
  const render=()=>{
   pointer.x+=(target.x-pointer.x)*.035;pointer.y+=(target.y-pointer.y)*.035;
   scrollCurrent+=(scrollTarget-scrollCurrent)*.045;
   world.rotation.y=pointer.x*.48+(reduced?0:frame*.0012)+scrollCurrent*.72;
   world.rotation.x=-pointer.y*.32+scrollCurrent*.22;
   sculpture.rotation.z=(reduced?0:frame*.0012)+scrollCurrent*.42;
   sculpture.rotation.y=(reduced?0:Math.sin(frame*.003)*.09)-scrollCurrent*.32;
   const pulse=1+Math.sin(scrollCurrent*Math.PI)*.055;
   sculpture.scale.setScalar(pulse);
   camera.position.z=(small?9.2:8.4)-scrollCurrent*.55;
   camera.position.y=-scrollCurrent*.24;
   camera.lookAt(0,0,0);
   rings.forEach((r,i)=>{if(!reduced)r.rotation.z+=(i===1?-.00075:.00065)});
   satellites.forEach((s,i)=>{if(!reduced)s.position.y=s.userData.baseY+Math.sin(frame*.016+i)*.035});
   renderer.render(scene,camera);frame++;
  };
  const loop=()=>{if(document.hidden||!visible){raf=0;return}render();raf=requestAnimationFrame(loop)};
  const visibility=()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else if(!document.hidden&&visible&&!reduced&&!raf)loop()};
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!document.hidden&&!reduced&&!raf)loop();else if(!visible&&raf){cancelAnimationFrame(raf);raf=0}},{threshold:0});
  observer.observe(host);document.addEventListener("visibilitychange",visibility);
  if(reduced)render();else loop();
  return()=>{cancelAnimationFrame(raf);observer.disconnect();document.removeEventListener("visibilitychange",visibility);window.removeEventListener("scroll",onScroll);ro.disconnect();host.removeEventListener("pointermove",move);host.removeEventListener("pointerleave",leave);renderer.dispose();particleGeo.dispose();core.geometry.dispose();inner.geometry.dispose();wire.geometry.dispose();rings.forEach(x=>x.geometry.dispose());satellites.forEach(x=>x.geometry.dispose());host.replaceChildren()};
 },[]);
 return React.createElement("div",{ref,className:"scene-host",role:"img","aria-label":"A metallic gold geometric sculpture that shifts perspective as the page scrolls"});
}