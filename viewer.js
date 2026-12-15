'use strict';
const T=THREE,$=id=>document.getElementById(id),pi=Math.PI;
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,250);
const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
renderer.outputEncoding=T.sRGBEncoding;
const canvas=renderer.domElement;
document.body.append(canvas);
const names=['Me 262','Bf 109','P-51D','P-38','B-17G'],titles=['Schwalbe','Gustav','Mustang','Lightning','Flying Fortress'],cn=['燕子','古斯塔夫','野馬','閃電','飛行堡壘'],span=[12.5,9.92,11.28,15.85,31.62];
let saved={};try{saved=JSON.parse(localStorage.wp3||'{}')}catch{}
let zh=saved.zh??navigator.language.startsWith('zh'),blue=saved.blue||false,selected=2,yaw,pitch,zoom;
const tr=(a,b)=>zh?b:a;
const paint=(id)=>{
 const m=new T.MeshStandardMaterial({color:0xffffff,metalness:[2,3].includes(id)?.31:.12,roughness:.51});
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 pos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npos=position;');
 s.fragmentShader='varying vec3 pos;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 const int kit=${id};
 vec3 p=pos/${[1,1,1,1.18,1.85][id].toFixed(2)};
 float x=abs(p.x),y=p.y,z=p.z;
 bool wing=x>0.58 && abs(y)<(kit==4?2.2:1.9);
 vec3 c=vec3(.38,.426,.47);
 float n=sin(12.*y+3.*sin(9.*x+6.*z))+sin(18.*z+sin(15.*y))+sin(17.*x+4.*y);
 if(kit<2){
 c=mix(vec3(.075,.10,.09),kit==0?vec3(.175,.174,.117):vec3(.19,.22,.24),smoothstep(-.03,.03,sin(2.*y+x*1.7)+.23*n));
 c=mix(c,vec3(.29,.36,.4),smoothstep(.02,.16,-z+.068*n+(wing?-.48:.08)));
 }else if(kit==4){
 c=mix(vec3(.165,.155,.079),vec3(.34,.36,.35),smoothstep(.18,.27,-z));
 }else if(z>.33 && y>.9 && (x<.48 || (kit==3 && abs(x-2.15)<.42))) c=vec3(.15,.16,.085);
 vec2 uv=wing?vec2(x,y):vec2(y,z);
 vec2 grid=uv*vec2(1.38,1.85);
 vec2 d=abs(fract(grid+.5)-.5);
 vec2 aa=max(fwidth(grid),vec2(.001));
 vec2 lines=1.-smoothstep(vec2(.001),aa+.004,d);
 c*=1.-.43*max(lines.x,lines.y);
 c*=1.-.24*(1.-smoothstep(.004,.013+aa.y,length(vec2(d.x-.026,fract(uv.y*14.)*.065))));
 c*=1.+.022*sin(floor(grid.x)*15.+floor(grid.y)*7.);
 if(wing){
 float yEdge=kit==4?(-1.38+.17*x):kit==0?(-1.12-.1*x):kit==3?(-1.14+.15*x):(-.64+.075*x);
 float flap=abs(y-yEdge);
 if(x>1.12)c*=1.-.48*(1.-smoothstep(.002,.012+fwidth(y),flap));
 float seam=abs(y-(-.32-.07*x));
 if(x>2.8)c*=1.-.14*(1.-smoothstep(.003,.019+fwidth(y),seam));
 }
 vec2 q;
 if(wing)q=vec2(y-(kit==0?-.6:kit==4?.0:.23),x-${[4.6,3.55,4.06,4.85,6.3][id].toFixed(2)});
 else q=vec2(z,y+${[2.38,2.12,2.1,3.85,2.22][id].toFixed(2)});
 if(kit<2){
 vec2 v=abs(q);
 if(max(v.x,v.y)<.43 && min(v.x,v.y)<.15)c=min(v.x,v.y)<.084?vec3(.018):vec3(.85);
 }else if(!wing || (p.x<0.)==(z>-.18)){
 if(length(q)<.365 || (abs(q.x)<.134 && abs(q.y)<.65))c=vec3(.018,.037,.085);
 if(length(q)>.335 && abs(q.x)<.094 && abs(q.y)<.61)c=vec3(.88);
 float t=mod(atan(q.y,q.x)+.62832,1.25664)-.62832;
 if(length(q)*cos(abs(t)-1.25664)<.105 && length(q)<.34)c=vec3(.93);
 }
 diffuseColor.rgb=c;
 `);};
 m.customProgramCacheKey=()=>String(id);return m;
};
const colors={belly:0xa5b3b6,olive:0x73744c,glass:0x91d0e5,frame:0x465853,rubber:0x25272b,seat:0x985e38,dark:0x192329,rim:0x929da0,gold:0xffc12e,red:0xc73526,white:0xeeede2,green:0x27956e,bronze:0x76503b};
const materials=Object.fromEntries(Object.entries(colors).map(([k,color])=>[k,new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness:k==='glass'?.11:.48,transparent:k==='glass',opacity:k==='glass'?.44:1,metalness:k==='rim'?.45:.07})]));
const models=[];
for(const {id,geometry,parts,pivots} of kits){
 const root=new T.Group(),body=new T.Group(),groups={},skin=paint(id),state=saved[id]||{hood:0,gear:true};
 root.rotation.x=-pi/2;scene.add(root);root.add(body);
 const gs=geometry.map(([v,f])=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(f);g.computeVertexNormals();return g});
 for(const [idx,c,p,[w,x,y,z],a] of parts){
  const obj=new T.Mesh(gs[idx],c==='skin'?skin:materials[c]);
  obj.position.fromArray(p);obj.quaternion.set(x,y,z,w);
  if(a){
   if(!groups[a]){const g=groups[a]=new T.Group();g.position.fromArray(pivots[a]||[0,0,0]);g.name=a;g.userData.speed=0;body.add(g)}
   obj.position.sub(groups[a].position);groups[a].add(obj);
  }else body.add(obj);
 }
 models[id]={root,body,groups,state,extension:+state.gear};
}
scene.add(new T.HemisphereLight(0xf9fcff,0xaca694,.54));
for(const [x,y,z,c,b] of [[-6,9,-3,0xffefd7,1.02],[4,4,5,0xcbeaff,.66],[2,1,-5,0xffffff,.38]]){
 const l=new T.DirectionalLight(c,b);l.position.set(x,y,z);scene.add(l);
}
function texture(shadow){
 const c=document.createElement('canvas');c.width=c.height=512;const a=c.getContext('2d');
 if(shadow){const g=a.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'#000b');g.addColorStop(1,'#0000');a.fillStyle=g;a.fillRect(0,0,512,512)}
 else for(let i=0;i<512;i+=32){a.fillStyle=i%128?'#cee5da21':'#cee5da55';a.fillRect(i,0,1,512);a.fillRect(0,i,512,1)}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t;
}
const grid=texture(false),shade=texture(true);grid.repeat.set(24,24);
function plane(map,size,opacity){
 const p=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false}));p.rotation.x=-pi/2;scene.add(p);return p;
}
const floor=plane(grid,240,.52);floor.renderOrder=-2;
for(const [i,m] of models.entries())if(m){
 m.shadows=[[1.15,.3],[.3,1.02]].map(([x,y])=>{const p=plane(shade,span[i],.64);p.scale.set(x,y,1);p.renderOrder=-1;return p});
}
const current=()=>models[selected];
function save(){try{localStorage.wp3=JSON.stringify({zh,blue,...models.map(m=>m?.state)})}catch{}}
let audio;
function clickSound(){
 try{audio??=new AudioContext();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=970;o.frequency.exponentialRampToValueAtTime(220,audio.currentTime+.028);g.gain.value=.09;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.04);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.045)}catch{}
}
let panMode=false,panX=0,panY=0,fitUnit=1,centerX=0,centerY=0,mid=0;
function labels(){
 const m=current(),open=m?.state.hood>50,running=m?.running;
 $('can').textContent=selected===4?(open?tr('Close door','關艙門'):tr('Open door','開艙門')):(open?tr('Close canopy','關座艙罩'):tr('Open canopy','開座艙罩'));
 $('gear').textContent=m?.state.gear?tr('Gear up','收起落架'):tr('Gear down','放起落架');
 $('spin').hidden=selected===0;
 $('spin').textContent=running?tr('Stop props','停止螺旋槳'):tr('Start props','啟動螺旋槳');
 $('spin').classList.toggle('running',!!running);
 $('pan').textContent=tr('Pan','平移');$('pan').setAttribute('aria-pressed',panMode);
 canvas.classList.toggle('pan',panMode);
 $('fit').textContent=tr('Center','置中');
 $('hint').textContent=panMode?tr('Drag to pan · Tap Pan again to rotate','拖曳平移 · 再按平移可切回旋轉'):
 matchMedia('(pointer: coarse), (max-width: 480px)').matches?tr('Drag to rotate · Two fingers to pan or zoom','單指旋轉 · 雙指平移或縮放'):tr('Drag to orbit · Shift-drag to pan · Scroll','拖曳旋轉 · Shift 拖曳平移 · 滾輪縮放');
}
function ui(){
 const m=current();
 $('series').textContent=tr('Window Playing  /  Vol. III','櫥窗玩趣  /  第三輯');
 $('title').textContent=m?names[selected]+' '+(zh?cn:titles)[selected]:tr('The collection','全機展示');
 $('list').replaceChildren();
 for(let i of [...kits.map(k=>k.id),5]){
  let b=document.createElement('button');b.textContent=names[i]||tr('All','全部');b.setAttribute('aria-pressed',i===selected);b.onclick=()=>select(i);$('list').append(b);
 }
 $('lang').textContent=tr('繁','EN');$('actions').hidden=!m;
 labels();
 $('reset').textContent=tr('Reset','重設');$('mat').textContent=blue?tr('Workbench','工作檯'):tr('Blueprint','藍圖');
 $('scale').textContent='1:72   /   '+(m?(span[selected]*100/72).toFixed(1)+' cm '+tr('span','翼展'):tr('5 kits','五架模型'));
 document.documentElement.lang=tr('en','zh-Hant');
 document.body.style.background=blue?'radial-gradient(ellipse at center,#296492,#102c4c)':'';
 fitView();
}
function select(i){
 panX=panY=0;selected=i;yaw=i===5?pi:.89;pitch=i===5?1.31:.48;zoom=1;
 models.forEach(({root},j)=>{root.visible=i===5||i===j;const [x,z]=i===5?[[-12,12],[2,12],[15,12],[-15,-6],[10,-6]][j]:[0,0];root.position.set(x,0,z)});
 ui();
}
// Measure the actual projected silhouettes between the two control rows.
function orient(){
 camera.position.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(98);
 camera.lookAt(0,0,0);camera.updateMatrixWorld();
}
function fitView(){
 orient();
 const top=document.querySelector('header').getBoundingClientRect().bottom;
 const bottom=document.querySelector('footer').getBoundingClientRect().top;
 mid=(top+bottom)/2;
 let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
 const mat=new T.Matrix4();
 for(const m of models)if(m.root.visible){
  m.root.updateMatrixWorld(true);
  m.body.traverseVisible(obj=>{
   if(!obj.isMesh)return;
   const a=obj.geometry.attributes.position.array;
   const e=mat.multiplyMatrices(camera.matrixWorldInverse,obj.matrixWorld).elements;
   for(let j=0;j<a.length;j+=3){
    const x=a[j],y=a[j+1],z=a[j+2];
    const u=e[0]*x+e[4]*y+e[8]*z+e[12],v=e[1]*x+e[5]*y+e[9]*z+e[13];
    l=Math.min(l,u);r=Math.max(r,u);b=Math.min(b,v);t=Math.max(t,v);
   }
  });
 }
 centerX=(l+r)/2;centerY=(b+t)/2;
 const height=Math.max(80,bottom-top);
 fitUnit=Math.max((r-l)/(.89*innerWidth),(t-b)/(.80*height),(selected===5?51:span[selected])/Math.min(innerWidth*.99,height*1.58));
 frame();
}
function frame(){
 const unit=fitUnit/zoom,w=innerWidth,h=innerHeight;
 camera.left=centerX-(w/2+panX)*unit;camera.right=camera.left+w*unit;
 camera.top=centerY+(mid+panY)*unit;camera.bottom=camera.top-h*unit;camera.updateProjectionMatrix();
}
function center(){panX=panY=0;zoom=1;fitView();invalidate()}
function resize(){labels();renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);center()}
$('fit').onclick=center;
$('pan').onclick=()=>{panMode=!panMode;labels()};
$('lang').onclick=()=>{zh=!zh;save();ui()};
$('mat').onclick=()=>{blue=!blue;save();ui()};
$('gear').onclick=()=>{const s=current().state;s.gear=!s.gear;clickSound();save();labels()};
$('can').onclick=()=>{const s=current().state;s.hood=s.hood>50?0:100;clickSound();labels();save()};
function spin(g,v=19){g.userData.speed=Math.min(45,g.userData.speed+v)}
$('spin').onclick=()=>{const m=current();m.running=!m.running;clickSound();labels()};
$('reset').onclick=()=>{models.forEach((m,i)=>{if(selected===5||i===selected){m.running=false;m.state={gear:true,hood:0};for(const g of Object.values(m.groups)){g.userData.speed=0;g.rotation.set(0,0,0)}}});panMode=false;save();select(selected)};
const ray=new T.Raycaster(),touches=new Map();
function hit(e){ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);return ray.intersectObjects(models.filter(m=>m.root.visible).map(m=>m.root),true).find(h=>h.object.parent.visible)?.object}
let start,part,panning;
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,e);
 panning=panMode||e.shiftKey||e.button!==0||touches.size>1;
 start=panning?null:e;part=start?hit(e)?.parent:null;
};
const dist=([a,b])=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
function magnify(v,x=innerWidth/2,y=mid,dx=0,dy=0){
 const old=zoom;zoom=T.MathUtils.clamp(zoom*v,.45,5);
 panX+=dx+(x-innerWidth/2-panX)*(1-zoom/old);
 panY+=dy+(y-mid-panY)*(1-zoom/old);frame();
}
canvas.onpointermove=e=>{
 const a=touches.get(e.pointerId);if(!a)return;
 const before=[...touches.values()];touches.set(e.pointerId,e);
 const dx=e.clientX-a.clientX,dy=e.clientY-a.clientY;
 if(before.length>1){
  if(before.length===2)magnify(dist([...touches.values()])/Math.max(1,dist(before)),(before[0].clientX+before[1].clientX)/2,(before[0].clientY+before[1].clientY)/2,dx/2,dy/2);
  return;
 }
 if(panning){panX+=dx;panY+=dy;frame();return}
 if(current()&&part?.name.startsWith('prop'))spin(part,Math.hypot(dx,dy)*.18);
 else if(['hood','door'].includes(part?.name)&&current()){
  const m=current();m.opening=m.state.hood=T.MathUtils.clamp(m.state.hood+dx*.85,0,100);labels();
 }else{yaw+=dx*.009;pitch=T.MathUtils.clamp(pitch+dy*.009,-1.55,1.55)}
};
canvas.onpointerup=e=>{
 touches.delete(e.pointerId);
 if(start&&dist([e,start])<5){
 if(!current()){const obj=hit(e);const i=models.findIndex(m=>obj&&(obj.parent===m.body||obj.parent.parent===m.body));if(i>=0)select(i)}
 else if(['hood','door'].includes(part?.name)){$('can').click()}
 else if(part?.name.startsWith('gear'))$('gear').click();
 else if(part?.name.startsWith('prop'))spin(part);
 }
 part=start=null;save();
};
canvas.onpointercancel=e=>{touches.delete(e.pointerId);part=start=null};
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)};
window.onkeydown=e=>{if(e.target.tagName==='INPUT')return;const k=e.key;if(k==='Home'){center();return}
 if((e.shiftKey||panMode)&&k.startsWith('Arrow')){
  e.preventDefault();panX+=32*((k==='ArrowRight')-(k==='ArrowLeft'));panY+=32*((k==='ArrowDown')-(k==='ArrowUp'));frame();return
 }
 if(k==='ArrowLeft')yaw-=.15;if(k==='ArrowRight')yaw+=.15;if(k==='ArrowUp')pitch=Math.min(1.55,pitch+.12);if(k==='ArrowDown')pitch=Math.max(-1.55,pitch-.12);if(k==='+'||k==='=')magnify(1.12);if(k==='-')magnify(.89)};
let last=0,previous='',idle=true;
function invalidate(e){if(e?.type==='pointermove'&&!touches.size)return;previous='';if(idle){idle=false;requestAnimationFrame(draw)}}
for(const ev of ['click','pointermove','pointerup','keydown','resize','wheel','input'])window.addEventListener(ev,invalidate);

function draw(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 orient();
 floor.position.y=selected===5?-3.5:selected===4?-3.5:-2.06;floor.visible=pitch>.02;
 models.forEach((m,i)=>{
 m.opening??=m.state.hood;
 m.opening+=T.MathUtils.clamp(m.state.hood-m.opening,-dt*155,dt*155);
 m.extension=T.MathUtils.clamp(m.extension+dt*(m.state.gear?1.65:-1.65),0,1);
 m.shadows.forEach(p=>{p.visible=m.root.visible&&floor.visible;p.position.copy(m.root.position);p.position.y=floor.position.y+.01});
 for(const [a,g] of Object.entries(m.groups)){
 if(a==='door')g.rotation.z=-m.opening*.019;
 if(a==='hood'){
  const f=m.opening*.01;
  if(i===0||i===1){
   const angle=-f*1.52,r=i===0?.43:.416,h=i===0?.597:.535;
   g.rotation.y=angle;g.position.set(-r+r*Math.cos(angle)-h*Math.sin(angle),0,h-r*Math.sin(angle)-h*Math.cos(angle));
  }else g.position.y=-f*(i===3?1.24:1.04);
 }
 if(a.startsWith('gear')){g.visible=m.extension>.16;const a=(1-m.extension)*1.53;
 if(!g.position.x || i>=3)g.rotation.x=-a;
 else g.rotation.y=a*Math.sign(g.position.x)*(i===1?-1:1)}
 if(a.startsWith('prop')){g.rotation.y+=dt*g.userData.speed*(i===3?Math.sign(g.position.x):1);const target=m.running?12:0;
 g.userData.speed+=(target-g.userData.speed)*(1-Math.exp(-dt*(m.running?4:1.9)));
 if(!m.running&&g.userData.speed<.025)g.userData.speed=0}
 }
 });
 const moving=models.some(m=>m.root.visible&&(m.running||m.opening!==m.state.hood||m.extension!==+m.state.gear||Object.values(m.groups).some(g=>g.userData.speed>.02)));
 const stamp=[selected,yaw,pitch,zoom,blue,zh].join(',');
 if(moving||stamp!==previous){renderer.render(scene,camera);previous=stamp;requestAnimationFrame(draw)}
 else{renderer.render(scene,camera);idle=true}

}
window.onresize=resize;select(2);resize();
