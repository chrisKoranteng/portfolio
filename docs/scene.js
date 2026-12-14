import React,{useEffect,useRef}from"react";
import*as THREE from"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export function HeroScene({onNodeSelect=()=>{}}){
 const ref=useRef(null);
 useEffect(()=>{
  const host=ref.current;if(!host)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small=matchMedia("(max-width: 700px)").matches;
  let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:!small,powerPreference:"high-performance"})}
  catch(e){host.classList.add("scene-fallback");return}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,small?1.1:1.5));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.08;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(36,1,.1,60);
  camera.position.set(0,0,small?10.2:9.2);
  const world=new THREE.Group();scene.add(world);
  scene.add(new THREE.AmbientLight(0xf5e8d4,1.25));
  const key=new THREE.PointLight(0xffd99a,82,22);key.position.set(2.8,3.5,5);scene.add(key);
  const rim=new THREE.PointLight(0x789889,34,18);rim.position.set(-3,-2,-3);scene.add(rim);
  const warm=new THREE.PointLight(0xb27c42,24,16);warm.position.set(0,-3,2);scene.add(warm);

  const network=new THREE.Group();world.add(network);
  const layerCounts=small?[3,4,4,3]:[4,6,6,4];
  const layerX=[-2.45,-.82,.82,2.45];
  const nodePositions=[];
  const interactiveNodes=[];
  let activeNode=null;
  const nodeGeometry=new THREE.SphereGeometry(1,small?14:20,small?12:16);
  const nodeMaterials=[
   new THREE.MeshPhysicalMaterial({color:0xd4a85e,emissive:0x69451b,emissiveIntensity:.52,metalness:.82,roughness:.22,clearcoat:1}),
   new THREE.MeshPhysicalMaterial({color:0xf0d9ae,emissive:0x77582c,emissiveIntensity:.42,metalness:.78,roughness:.2,clearcoat:1}),
   new THREE.MeshPhysicalMaterial({color:0x91aa98,emissive:0x294638,emissiveIntensity:.48,metalness:.68,roughness:.25})
  ];
  layerCounts.forEach((count,layer)=>{
   const layerNodes=[];
   for(let i=0;i<count;i++){
    const y=(i-(count-1)/2)*(small?.83:.78);
    const z=Math.sin((i+1)*(layer+2)*.83)*.27+(layer===1||layer===2?.12:0);
    const position=new THREE.Vector3(layerX[layer],y,z);
    const radius=(layer===1||layer===2)?.135:.155;
    const node=new THREE.Mesh(nodeGeometry,nodeMaterials[(layer+i)%nodeMaterials.length]);
    node.position.copy(position);node.scale.setScalar(radius);node.userData.phase=(layer*count+i)*.73;node.userData.layer=layer;node.userData.index=i;
    network.add(node);layerNodes.push({mesh:node,position});interactiveNodes.push(node);
   }
   nodePositions.push(layerNodes);
  });

  const edgePositions=[];
  for(let layer=0;layer<nodePositions.length-1;layer++){
   for(const from of nodePositions[layer]){
    for(const to of nodePositions[layer+1]){
     edgePositions.push(from.position.x,from.position.y,from.position.z,to.position.x,to.position.y,to.position.z);
    }
   }
  }
  const edgeGeometry=new THREE.BufferGeometry();
  edgeGeometry.setAttribute("position",new THREE.Float32BufferAttribute(edgePositions,3));
  const edgeMaterial=new THREE.LineBasicMaterial({color:0xc49a5a,transparent:true,opacity:small?.25:.31});
  const edges=new THREE.LineSegments(edgeGeometry,edgeMaterial);network.add(edges);

  const signalGeometry=new THREE.SphereGeometry(1,10,8);
  const signalMaterial=new THREE.MeshBasicMaterial({color:0xffe1a1});
  const paths=[];
  const pathCandidates=[];
  for(let layer=0;layer<nodePositions.length-1;layer++){
   for(let i=0;i<nodePositions[layer].length;i++){
    const next=(i*2+layer)%nodePositions[layer+1].length;
    pathCandidates.push([nodePositions[layer][i].position,nodePositions[layer+1][next].position]);
   }
  }
  const signalCount=small?6:10;
  for(let i=0;i<signalCount;i++){
   const [start,end]=pathCandidates[(i*3)%pathCandidates.length];
   const signal=new THREE.Mesh(signalGeometry,signalMaterial);
   signal.scale.setScalar(small?.035:.043);
   network.add(signal);
   paths.push({mesh:signal,start,end,phase:i/signalCount});
  }

  const dustCount=small?48:100;
  const dustPositions=new Float32Array(dustCount*3);
  for(let i=0;i<dustCount;i++){
   const angle=i*2.39996,r=3.05+(i%dustCount)/dustCount*1.3;
   dustPositions[i*3]=Math.cos(angle)*r;
   dustPositions[i*3+1]=Math.sin(angle)*r*.68;
   dustPositions[i*3+2]=Math.sin(i*1.7)*1.4;
  }
  const dustGeometry=new THREE.BufferGeometry();
  dustGeometry.setAttribute("position",new THREE.BufferAttribute(dustPositions,3));
  const dust=new THREE.Points(dustGeometry,new THREE.PointsMaterial({color:0xb88a4e,size:.018,transparent:true,opacity:.52}));
  world.add(dust);

  host.appendChild(renderer.domElement);renderer.domElement.className="scene-canvas";
  const pointer={x:0,y:0},target={x:0,y:0};
  const raycaster=new THREE.Raycaster();
  const pointerNdc=new THREE.Vector2();
  const pickNode=e=>{
   const rect=renderer.domElement.getBoundingClientRect();
   pointerNdc.set(((e.clientX-rect.left)/rect.width)*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
   raycaster.setFromCamera(pointerNdc,camera);
   const hit=raycaster.intersectObjects(interactiveNodes,false)[0];
   if(hit){activeNode=hit.object;onNodeSelect({layer:activeNode.userData.layer,index:activeNode.userData.index});}
  };
  const hoverNode=e=>{
   if(e.pointerType==="touch")return;
   const rect=renderer.domElement.getBoundingClientRect();
   pointerNdc.set(((e.clientX-rect.left)/rect.width)*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
   raycaster.setFromCamera(pointerNdc,camera);
   renderer.domElement.style.cursor=raycaster.intersectObjects(interactiveNodes,false).length?"pointer":"grab";
  };
  const syncSelection=e=>{const d=e.detail||{};activeNode=interactiveNodes.find(n=>n.userData.layer===d.layer&&n.userData.index===d.index)||null;};
  window.addEventListener("cbk-network-select",syncSelection);
  renderer.domElement.addEventListener("pointerdown",pickNode);
  renderer.domElement.addEventListener("pointermove",hoverNode);
  let scrollTarget=0,scrollCurrent=0,frame=0,raf=0,visible=true;
  const move=e=>{const r=host.getBoundingClientRect();target.x=(e.clientX-r.left)/r.width-.5;target.y=(e.clientY-r.top)/r.height-.5};
  const leave=()=>{target.x=0;target.y=0};
  if(!small&&!reduced){host.addEventListener("pointermove",move,{passive:true});host.addEventListener("pointerleave",leave,{passive:true})}
  const onScroll=()=>{const rect=host.getBoundingClientRect();scrollTarget=THREE.MathUtils.clamp(-rect.top/Math.max(1,window.innerHeight*1.45),0,1)};
  window.addEventListener("scroll",onScroll,{passive:true});onScroll();
  const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w<480?10.5:9.2;camera.updateProjectionMatrix()};
  const ro=new ResizeObserver(resize);ro.observe(host);resize();

  const render=()=>{
   pointer.x+=(target.x-pointer.x)*.035;pointer.y+=(target.y-pointer.y)*.035;
   scrollCurrent+=(scrollTarget-scrollCurrent)*.045;
   world.rotation.y=pointer.x*.3+(reduced?0:frame*.00055)+scrollCurrent*.48;
   world.rotation.x=-pointer.y*.2+scrollCurrent*.12;
   network.rotation.z=(reduced?0:Math.sin(frame*.002)*.018)+scrollCurrent*.18;
   network.rotation.y=(reduced?0:Math.sin(frame*.003)*.025)-scrollCurrent*.2;
   const breathe=1+Math.sin(frame*.018)*.009;
   network.scale.setScalar(breathe);
   nodePositions.flat().forEach(({mesh})=>{
    if(!reduced){const pulse=1+Math.sin(frame*.035+mesh.userData.phase)*.055;const base=mesh.userData.layer===1||mesh.userData.layer===2?.135:.155;mesh.scale.setScalar(base*pulse*(mesh===activeNode?1.72:1))}
    if(mesh.material.emissiveIntensity!==undefined)mesh.material.emissiveIntensity=mesh===activeNode?1.35:.48;
   });
   paths.forEach(({mesh,start,end,phase})=>{
    const t=reduced?.5:(frame*.008+phase)%1;
    mesh.position.lerpVectors(start,end,t);
   });
   dust.rotation.z=reduced?0:frame*.00012;
   camera.position.z=(small?10.5:9.2)-scrollCurrent*.38;
   camera.position.y=-scrollCurrent*.16;
   camera.lookAt(0,0,0);
   renderer.render(scene,camera);frame++;
  };
  const loop=()=>{if(document.hidden||!visible){raf=0;return}render();raf=requestAnimationFrame(loop)};
  const visibility=()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else if(!document.hidden&&visible&&!reduced&&!raf)loop()};
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!document.hidden&&!reduced&&!raf)loop();else if(!visible&&raf){cancelAnimationFrame(raf);raf=0}},{threshold:0});
  observer.observe(host);document.addEventListener("visibilitychange",visibility);
  if(reduced)render();else loop();
  return()=>{
   window.removeEventListener("cbk-network-select",syncSelection);renderer.domElement.removeEventListener("pointerdown",pickNode);renderer.domElement.removeEventListener("pointermove",hoverNode);cancelAnimationFrame(raf);observer.disconnect();document.removeEventListener("visibilitychange",visibility);window.removeEventListener("scroll",onScroll);ro.disconnect();host.removeEventListener("pointermove",move);host.removeEventListener("pointerleave",leave);
   renderer.dispose();edgeGeometry.dispose();nodeGeometry.dispose();signalGeometry.dispose();dustGeometry.dispose();
   nodeMaterials.forEach(m=>m.dispose());edgeMaterial.dispose();signalMaterial.dispose();dust.material.dispose();host.replaceChildren();
  };
 },[]);
 return React.createElement("div",{ref,className:"scene-host",role:"group","aria-label":"Interactive three-dimensional neural network. Select a glowing neuron to explore its layer."});
}
