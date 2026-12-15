const fs=require('fs'),assert=require('node:assert/strict'),T=require('../three.min.js');
const nodes={},element=()=>({append(){},replaceChildren(){},setAttribute(){},classList:{toggle(){}},style:{},getBoundingClientRect:()=>({bottom:104,top:700}),getContext:()=>({fillRect(){},createRadialGradient:()=>({addColorStop(){}})})});
const doc={body:element(),documentElement:{},createElement:element,querySelector:element,getElementById:id=>nodes[id]??=element()};
let tick,frames=0;
T.WebGLRenderer=class{domElement={...element(),setPointerCapture(){}};setSize(){}setPixelRatio(){}render(){frames++}};
const env={THREE:T,document:doc,window:{addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,matchMedia:()=>({matches:true}),navigator:{language:'en'},requestAnimationFrame:fn=>tick=fn};
const app=Function(...Object.keys(env),fs.readFileSync('kits.js','utf8')+fs.readFileSync('viewer.js','utf8')+';return {canvas,select,draw,current,view:()=>[panX,panY,zoom,yaw,pitch]}')(...Object.values(env));
tick(16);assert(frames);
const send=(type,pointerId,clientX,clientY)=>app.canvas['onpointer'+type]({pointerId,clientX,clientY,button:0});
const pose=app.view().slice(3);
send('down',1,95,100);send('down',2,295,100);
send('move',1,125,140);send('move',2,325,140);
const near=(v,x)=>assert(Math.abs(v-x)<1e-6);
[30,40,1,...pose].forEach((x,i)=>near(app.view()[i],x));
send('move',1,75,140);send('move',2,375,140);near(app.view()[2],1.5);
send('up',1,75,140);send('up',2,375,140);nodes.fit.onclick();
assert.deepEqual(app.view(),[0,0,1,...pose]);
let time=16;
function run(n){while(n--)app.draw(time+=20)}
for(let i=0;i<5;i++){
 app.select(i);const m=app.current();assert.equal(nodes.spin.hidden,i===0);
 nodes.gear.onclick();nodes.can.onclick();if(i)nodes.spin.onclick();run(120);
 assert.equal(m.opening,100);assert.equal(m.extension,0);
 const props=Object.values(m.groups).filter(g=>g.name.startsWith('prop'));
 assert(props.every(g=>g.userData.speed>11));
 nodes.fit.onclick();assert.equal(m.state.hood,100);
 nodes.gear.onclick();nodes.can.onclick();if(i)nodes.spin.onclick();run(200);
 assert.equal(m.extension,1);assert.equal(m.opening,0);assert(props.every(g=>g.userData.speed===0));
}
console.log('First frame, two-finger pan, pinch, center, and all five action sets passed.');
