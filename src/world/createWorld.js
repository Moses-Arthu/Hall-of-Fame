// The 3D Hall of Fame: porch, conference room, chairs, frames and the exit.
// Ported from the working scene in index.html. The React app passes in a `host`
// object so the scene can read and change the app's state without touching the DOM directly.
import * as THREE from 'three';

export function createWorld(host) {
 const { canvas, tipEl, loadingEl, projects, hintText, art } = host;
 const hintEl = { set textContent(v) { host.hint(v); } };
 const $ = (id) => ({ gl: canvas, tip: tipEl, loading: loadingEl, hint: hintEl })[id];
 const state = {
  get scene() { return host.getScene(); }, set scene(v) { host.setScene(v); },
  get idx() { return host.getIdx(); }, set idx(v) { host.selectProject(v); },
 };
 const setScene = (s) => host.setScene(s);
 const steps = (n) => host.steps(n);
 const leave = () => host.leave();
 const fade = (fn) => host.fade(fn);
 $('loading').remove();
 const T=THREE,PI=Math.PI;
 const cv=$('gl');
 /* same full-quality look on every device: sharp render, shadows and lights, smooth frame rate */
 const LOW=false;
 const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
 R.setPixelRatio(Math.min(devicePixelRatio,2));
 R.outputColorSpace=T.SRGBColorSpace;
 R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.82;
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 const S=new T.Scene();S.background=new T.Color('#dfe3e6');
 const cam=new T.PerspectiveCamera(52,1,.04,80);
 const aniso=R.capabilities.getMaxAnisotropy();

 /* seeded random so the room looks the same every visit */
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 function ctex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
 const M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c},o));
 const box=(w,h,d,m,x,y,z,parent=S,shadow=true)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o};

 /* soft studio reflections for metal and leather */
 const pm=new T.PMREMGenerator(R),env=new T.Scene();
 env.add(new T.Mesh(new T.BoxGeometry(20,10,20),new T.MeshBasicMaterial({color:'#8d8f92',side:T.BackSide})));
 const win=new T.Mesh(new T.PlaneGeometry(14,6),new T.MeshBasicMaterial({color:'#ffffff'}));win.position.set(9.5,1,0);win.rotation.y=-PI/2;env.add(win);
 const top=new T.Mesh(new T.PlaneGeometry(14,14),new T.MeshBasicMaterial({color:'#f3d2a8'}));top.position.y=4.9;top.rotation.x=PI/2;env.add(top);
 S.environment=pm.fromScene(env,.04).texture;

 /* lights: daylight from the windows on the right, warm fill from the ceiling */
 S.add(new T.HemisphereLight('#ffffff','#9b8a78',.3));
 const sun=new T.DirectionalLight('#fff6ea',1.25);sun.position.set(7,6.5,-3);sun.target.position.set(0,0,-6);S.add(sun,sun.target);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:25});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;
 const fill=new T.PointLight('#ffe2bd',.35,14);fill.position.set(0,2.6,-6);S.add(fill);

 /* room shell: x -4..4, floor y 0, ceiling y 3, back wall z -11 */
 const concrete=ctex(512,512,(g,w,h)=>{g.fillStyle='#b9b6b1';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=rnd()*w,y=rnd()*h,r=30+rnd()*90,gr=g.createRadialGradient(x,y,0,x,y,r);const d=rnd()<.5?'0,0,0':'255,255,255';gr.addColorStop(0,`rgba(${d},.05)`);gr.addColorStop(1,`rgba(${d},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}for(let i=0;i<9000;i++){g.fillStyle=`rgba(${rnd()<.5?'60,58,55':'255,255,255'},${.06+rnd()*.12})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*1.5,1+rnd()*1.5)}},[5,10]);
 const floor=new T.Mesh(new T.PlaneGeometry(8,16),M('#d9d6d0',{map:concrete,roughness:.42,envMapIntensity:.45}));floor.rotation.x=-PI/2;floor.position.set(0,0,-6);floor.receiveShadow=true;S.add(floor);

 const ceilBase=new T.Mesh(new T.PlaneGeometry(8,13),M('#1e140d',{roughness:.9}));ceilBase.rotation.x=PI/2;ceilBase.position.set(0,3.06,-4.5);S.add(ceilBase);
 const slatN=84,slats=new T.InstancedMesh(new T.BoxGeometry(.05,.07,13),M('#ffffff',{roughness:.62}),slatN),dm=new T.Object3D(),col=new T.Color();
 for(let i=0;i<slatN;i++){dm.position.set(-4+(i+.5)*8/slatN,2.99,-4.5);dm.updateMatrix();slats.setMatrixAt(i,dm.matrix);col.setHSL(.065+rnd()*.012,.5+rnd()*.08,.3+rnd()*.06);slats.setColorAt(i,col)}
 S.add(slats);

 /* left wall: warm wood planks with a big welcome screen */
 const planks=ctex(1024,512,(g,w,h)=>{for(let x=0;x<w;x+=128){g.fillStyle=`hsl(28 ${42+rnd()*10}% ${46+rnd()*6}%)`;g.fillRect(x,0,128,h);for(let k=0;k<46;k++){g.strokeStyle=`rgba(110,62,25,${.05+rnd()*.09})`;g.lineWidth=.8+rnd()*2;const xx=x+rnd()*128;g.beginPath();g.moveTo(xx,0);g.bezierCurveTo(xx+rnd()*10-5,h*.33,xx+rnd()*10-5,h*.66,xx+rnd()*6-3,h);g.stroke()}g.fillStyle='rgba(60,32,12,.4)';g.fillRect(x,0,2,h)}},[4,1]);
 const lwall=new T.Mesh(new T.PlaneGeometry(13,3),M('#ffffff',{map:planks,roughness:.55}));lwall.rotation.y=PI/2;lwall.position.set(-4,1.5,-4.5);lwall.receiveShadow=true;S.add(lwall);
 const drawScreen=(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#1c1f24');gr.addColorStop(1,'#0e1013');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#000';g.fillRect(w/2-2,0,4,h);g.fillRect(0,h/2-2,w,4);g.textAlign='center';g.fillStyle='#f0cf86';g.shadowColor='rgba(240,200,110,.6)';g.shadowBlur=24;g.font='96px Marcellus, Georgia, serif';g.fillText('Hall of Fame',w/2,h*.47);g.shadowBlur=0;g.fillStyle='#e9dfcf';g.font='34px Inter, sans-serif';g.fillText('Welcome, please take a seat',w/2,h*.62)};
 const screenTex=ctex(1024,576,drawScreen);
 box(.06,1.55,2.75,M('#111317',{roughness:.3}),-3.96,1.5,-4.4);
 const scr=new T.Mesh(new T.PlaneGeometry(2.7,1.5),new T.MeshStandardMaterial({color:'#000',roughness:.25,emissive:'#ffffff',emissiveMap:screenTex,emissiveIntensity:.95}));scr.rotation.y=PI/2;scr.position.set(-3.925,1.5,-4.4);S.add(scr);
 document.fonts?.load('96px Marcellus').then(()=>{drawScreen(screenTex.image.getContext('2d'),1024,576);screenTex.needsUpdate=true});

 /* right wall: floor-to-ceiling windows onto a bright city */
 const sky=ctex(512,1024,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#b7d5ec');gr.addColorStop(.55,'#dbe9f2');gr.addColorStop(1,'#eef3f5');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<16;i++){const x=rnd()*w-30,bw=40+rnd()*90,bh=260+rnd()*560,c=150+rnd()*40|0;g.fillStyle=`rgba(${c-30},${c-5},${c+20},.55)`;g.fillRect(x,h-bh,bw,bh);g.fillStyle='rgba(255,255,255,.22)';for(let y=h-bh+10;y<h;y+=16)g.fillRect(x+5,y,bw-10,4)}},[3,1]);
 const glass=new T.Mesh(new T.PlaneGeometry(13,3),new T.MeshBasicMaterial({map:sky}));glass.rotation.y=-PI/2;glass.position.set(4.02,1.5,-4.5);S.add(glass);
 const white=M('#f2f1ee',{roughness:.5});
 for(let z=2;z>=-11;z-=2.17)box(.1,3,.1,white,3.97,1.5,z);
 box(.14,.08,13,white,3.95,.04,-4.5);box(.14,.1,13,white,3.95,2.95,-4.5);

 /* back wall with the exit doorway */
 const wallShape=new T.Shape();wallShape.moveTo(-4,0);wallShape.lineTo(4,0);wallShape.lineTo(4,3.1);wallShape.lineTo(-4,3.1);wallShape.lineTo(-4,0);
 const hole=(x0,x1,y1)=>{const p=new T.Path();p.moveTo(x0,0);p.lineTo(x0,y1);p.lineTo(x1,y1);p.lineTo(x1,0);p.lineTo(x0,0);wallShape.holes.push(p)};
 hole(2.35,3.35,2.2);
 const bwall=new T.Mesh(new T.ShapeGeometry(wallShape),M('#efeeea',{roughness:.85}));bwall.position.z=-11;bwall.receiveShadow=true;S.add(bwall);
 const dark=M('#26272a',{roughness:.4,metalness:.3});
 
 /* exit doorway, trim and the door itself */
 box(.08,2.28,.14,white,2.31,1.14,-10.98);box(.08,2.28,.14,white,3.39,1.14,-10.98);box(1.16,.08,.14,white,2.85,2.24,-10.98);
 const doorTex=ctex(256,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#9b5428');gr.addColorStop(.5,'#b9703c');gr.addColorStop(1,'#99532a');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let k=0;k<70;k++){g.strokeStyle=`rgba(70,35,12,${.05+rnd()*.08})`;g.lineWidth=1+rnd()*2;const x=rnd()*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+8,h*.3,x-8,h*.7,x+3,h);g.stroke()}const pan=(y,ph)=>{g.strokeStyle='rgba(60,28,8,.55)';g.lineWidth=5;g.strokeRect(42,y,w-84,ph);g.strokeStyle='rgba(255,220,180,.18)';g.lineWidth=2;g.strokeRect(48,y+6,w-96,ph-12)};pan(40,190);pan(270,200)});
 const hinge=new T.Group();hinge.position.set(2.36,0,-10.97);S.add(hinge);
 const leaf=box(.98,2.18,.045,M('#ffffff',{map:doorTex,roughness:.5}),.49,1.09,0,hinge);
 box(.03,.16,.04,M('#cfd3d6',{metalness:1,roughness:.25}),.86,1.05,.04,hinge);
 const exitTex=ctex(256,96,(g,w,h)=>{g.fillStyle='#14a457';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 64px Inter, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('EXIT',w/2,h/2+3)});
 const sign=new T.Mesh(new T.BoxGeometry(.42,.16,.05),[dark,dark,dark,dark,new T.MeshStandardMaterial({color:'#000',emissive:'#fff',emissiveMap:exitTex,emissiveIntensity:1.2}),dark]);sign.position.set(2.85,2.5,-10.95);S.add(sign);
 const exitGlow=new T.PointLight('#3dff8a',.25,2.2);exitGlow.position.set(2.85,2.45,-10.6);S.add(exitGlow);
 /* what you see through the exit: the porch outside */
 const outside=new T.Mesh(new T.PlaneGeometry(4.4,3.2),new T.MeshBasicMaterial({color:'#000'}));outside.position.set(2.85,1.45,-14);S.add(outside);
 const tunnelM=M('#e8e4dc',{roughness:.9});box(.06,2.3,3,tunnelM,2.32,1.15,-12.5,S,false);box(.06,2.3,3,tunnelM,3.38,1.15,-12.5,S,false);box(1.1,.06,3,tunnelM,2.85,2.28,-12.5,S,false);

 /* low credenza with binders under the frames */
 const lightWood=M('#c9a47c',{roughness:.55});
 box(3.6,.7,.45,lightWood,0,.35,-10.76);
 const binder=M('#8f969d',{roughness:.6});
 for(const sx of[-1.25,1.0])for(let i=0;i<9;i++)box(.045,.3,.26,binder,sx+i*.05,.85,-10.8);

 /* linear pendant lights */
 for(const x of[-2.3,0,2.3]){const bar=box(.07,.05,7.5,M('#141414',{roughness:.4}),x,2.62,-6,S,false);
  const strip=new T.Mesh(new T.PlaneGeometry(.04,7.4),new T.MeshBasicMaterial({color:'#fffdf6'}));strip.rotation.x=PI/2;strip.position.set(x,2.594,-6);S.add(strip);
  for(const z of[-3,-9])box(.006,.36,.006,M('#222'),x,2.82,z,S,false)}

 /* the table: dark wood top on two fluted pedestals */
 const darkWood=ctex(256,1024,(g,w,h)=>{g.fillStyle='#3a3936';g.fillRect(0,0,w,h);for(let k=0;k<220;k++){g.strokeStyle=`rgba(${rnd()<.5?'255,255,255':'0,0,0'},${.025+rnd()*.05})`;g.lineWidth=.6+rnd()*2.5;const x=rnd()*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rnd()*14-7,h*.33,x+rnd()*14-7,h*.66,x+rnd()*8-4,h);g.stroke()}});
 const TZ=-7,TL=6.4;
 const tableTop=box(1.55,.065,TL,M('#ffffff',{map:darkWood,roughness:.32,envMapIntensity:.9}),0,.75,TZ);
 const inlay=new T.Mesh(new T.PlaneGeometry(.05,TL*.62),M('#cfd0cf',{roughness:.3,metalness:.4}));inlay.rotation.x=-PI/2;inlay.position.set(0,.7835,TZ);S.add(inlay);
 const flutes=ctex(128,32,(g,w,h)=>{for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'#141414');gr.addColorStop(.5,'#3a3a3a');gr.addColorStop(1,'#141414');g.fillStyle=gr;g.fillRect(x,0,16,h)}},[6,1]);
 for(const z of[TZ+1.6,TZ-1.6])box(.62,.72,1.1,M('#ffffff',{map:flutes,roughness:.45}),0,.36,z);

 /* office chairs, modelled from scratch: high leather back, padded arms, chrome five-star base */
 const leather=M('#1c1c1f',{roughness:.46,envMapIntensity:.8});
 const chrome=M('#d6d9dc',{metalness:1,roughness:.2});
 const plastic=M('#101010',{roughness:.6});
 const rrect=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
 const ext=(sh,d,b)=>{const g=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:12});g.center();return g};
 const backShape=(()=>{const s=new T.Shape(),bw=.235,tw=.2,h=.8,r=.11;s.moveTo(-bw+.05,0);s.lineTo(bw-.05,0);s.quadraticCurveTo(bw,0,bw,.05);s.lineTo(tw,h-r);s.quadraticCurveTo(tw,h,tw-r,h);s.lineTo(-tw+r,h);s.quadraticCurveTo(-tw,h,-tw,h-r);s.lineTo(-bw,.05);s.quadraticCurveTo(-bw,0,-bw+.05,0);return s})();
 const gSeat=ext(rrect(.5,.47,.1),.055,.035);
 const gBack=new T.ExtrudeGeometry(backShape,{depth:.045,bevelEnabled:true,bevelThickness:.03,bevelSize:.025,bevelSegments:5,curveSegments:14});gBack.translate(0,0,-.022);
 const gSeam=new T.BoxGeometry(.4,.008,.002);
 const gPad=ext(rrect(.075,.3,.035),.025,.012);
 const gLeg=new T.BoxGeometry(.05,.035,.33);gLeg.translate(0,0,.165);
 const gCaster=new T.CylinderGeometry(.03,.03,.035,18);gCaster.rotateZ(PI/2);
 const gPost=new T.BoxGeometry(.028,.17,.03),gMech=new T.BoxGeometry(.24,.05,.24),gGas=new T.CylinderGeometry(.026,.026,.3,18),gShroud=new T.CylinderGeometry(.045,.04,.14,18),gBracket=new T.BoxGeometry(.07,.2,.04);
 function makeChair(){
  const c=new T.Group();
  const add=(g,m,x,y,z,rx=0,ry=0,p=c)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
  add(gSeat,leather,0,.48,.02,-PI/2);
  const back=new T.Group();back.position.set(0,.53,-.24);back.rotation.x=-.14;c.add(back);
  add(gBack,leather,0,0,0,0,0,back);
  for(const y of[.28,.46,.64])add(gSeam,M('#0c0c0d'),0,y,.05,0,0,back);
  add(gBracket,plastic,0,.48,-.25);
  for(const s of[-1,1]){add(gPost,chrome,s*.27,.6,.03);add(gPad,plastic,s*.27,.7,.03,-PI/2)}
  add(gMech,plastic,0,.42,0);add(gGas,chrome,0,.26,0);add(gShroud,plastic,0,.17,0);
  for(let i=0;i<5;i++){const a=i/5*PI*2;add(gLeg,chrome,0,.085,0,0,a);add(gCaster,plastic,Math.sin(a)*.32,.03,Math.cos(a)*.32,0,a)}
  return c}
 const chairs=[];
 const place=(x,z,ry,sit)=>{const c=makeChair(),wob=(rnd()-.5)*.14;c.position.set(x,0,z);c.rotation.y=ry+wob;S.add(c);
  const fwd=new T.Vector3(Math.sin(ry),0,Math.cos(ry));c.userData={home:c.position.clone(),rot:c.rotation.y,fwd,sit,ci:chairs.length};chairs.push(c)};
 place(0,TZ+TL/2+.55,PI,true);                                     /* head of the table, facing the frames */
 for(const z of[-4.75,-6.15,-7.55,-8.95]){place(-1.12,z,PI/2,true);place(1.12,z,-PI/2,true)}
 place(0,TZ-TL/2-.5,0,false);                                     /* far end, against the credenza */

 const ring=new T.Mesh(new T.RingGeometry(.42,.49,64),new T.MeshBasicMaterial({color:'#e3b553',transparent:true,opacity:.85,depthWrite:false}));ring.rotation.x=-PI/2;ring.position.y=.006;ring.visible=false;S.add(ring);

 /* the Hall of Fame frames on the back wall */
 const gold=M('#c9a14a',{metalness:.85,roughness:.3});
 /* brushed gold with a soft sheen, so the frames catch the light like real gilt */
 const goldTex=ctex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#ecd08a');gr.addColorStop(.35,'#b8892f');gr.addColorStop(.6,'#f2dc98');gr.addColorStop(1,'#8c6322');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let k=0;k<240;k++){g.strokeStyle=`rgba(255,240,190,${.04+rnd()*.08})`;g.lineWidth=.6+rnd();const y=rnd()*h;g.beginPath();g.moveTo(0,y);g.lineTo(w,y+(rnd()-.5)*6);g.stroke()}});
 const goldM=M('#ffffff',{map:goldTex,metalness:.9,roughness:.28});
 const frames=projects.map((p,i)=>{
  const g=new T.Group(),x=(i-(projects.length-1)/2)*.78;g.position.set(x,1.9,-10.96);S.add(g);
  box(.6,.74,.06,goldM,0,0,0,g);
  box(.52,.66,.012,M('#2a2118',{roughness:.8}),0,0,.03,g,false);
  box(.5,.64,.01,M('#f6f1e6',{roughness:.9}),0,0,.02,g,false);
  const c=document.createElement('canvas');c.width=400;c.height=500;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;
  const img=new Image();img.onload=()=>{const x=c.getContext('2d');x.fillStyle='#f6f1e6';x.fillRect(0,0,400,500);const sc=Math.min(400/img.width,500/img.height),w=img.width*sc,h=img.height*sc;x.drawImage(img,(400-w)/2,(500-h)/2,w,h);t.needsUpdate=true};
  img.src=p.img||'data:image/svg+xml,'+encodeURIComponent(art(p).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" '));
  const pic=new T.Mesh(new T.PlaneGeometry(.4,.5),new T.MeshStandardMaterial({map:t,roughness:.5}));pic.position.z=.027;g.add(pic);
  /* glass in front of the picture: a faint reflection, so it reads as framed glass */
  const glass=new T.Mesh(new T.PlaneGeometry(.5,.64),new T.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.13,roughness:.04,metalness:0,clearcoat:1,clearcoatRoughness:.03,depthWrite:false}));glass.position.z=.045;g.add(glass);
  const spot=new T.SpotLight('#fff0d6',.0,3,.5,.6);spot.position.set(x,2.9,-10.3);spot.target=g;S.add(spot);
  g.userData={fi:i,spot};return g});

 /* ================= outside: the front porch, modelled from scratch ================= */
 const black=M('#161616',{roughness:.45});
 const trim=M('#f3f1ec',{roughness:.5});
 const trimFlat=M('#f3f1ec',{roughness:.5,flatShading:true});

 /* sky, lawn, path */
 const skyDome=new T.Mesh(new T.SphereGeometry(70,32,16),new T.MeshBasicMaterial({side:T.BackSide,depthWrite:false,map:ctex(16,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#6fa6d8');gr.addColorStop(.42,'#c4ddef');gr.addColorStop(.5,'#e6edf0');gr.addColorStop(1,'#e6edf0');g.fillStyle=gr;g.fillRect(0,0,w,h)})}));S.add(skyDome);
 const grass=ctex(256,256,(g,w,h)=>{g.fillStyle='#5b7a3a';g.fillRect(0,0,w,h);for(let i=0;i<6000;i++){g.fillStyle=`hsla(${78+rnd()*30},${35+rnd()*25}%,${24+rnd()*22}%,.65)`;g.fillRect(rnd()*w,rnd()*h,1,2+rnd()*3)}},[45,45]);
 const lawn=new T.Mesh(new T.PlaneGeometry(140,140),M('#ffffff',{map:grass,roughness:1}));lawn.rotation.x=-PI/2;lawn.position.y=-.6;lawn.receiveShadow=true;S.add(lawn);
 box(1.8,.04,9,M('#c9c4ba',{map:concrete,roughness:.8}),0,-.58,10.4,S,false);

 /* the house front: grey lap siding with the door opening */
 const siding=ctex(256,512,(g,w,h)=>{const n=16,bh=h/n;for(let i=0;i<n;i++){const y=i*bh,gr=g.createLinearGradient(0,y,0,y+bh);gr.addColorStop(0,'#a3adb5');gr.addColorStop(.82,'#929ca4');gr.addColorStop(1,'#646c73');g.fillStyle=gr;g.fillRect(0,y,w,bh)}});
 siding.wrapS=siding.wrapT=T.RepeatWrapping;siding.repeat.set(1/2.4,1/2.4);
 const doorHole=()=>{const d=new T.Path();d.moveTo(-.5,0);d.lineTo(-.5,2.2);d.lineTo(.5,2.2);d.lineTo(.5,0);d.lineTo(-.5,0);return d};
 const fs=new T.Shape();fs.moveTo(-5.6,-.6);fs.lineTo(5.6,-.6);fs.lineTo(5.6,3.6);fs.lineTo(-5.6,3.6);fs.lineTo(-5.6,-.6);fs.holes.push(doorHole());
 const facade=new T.Mesh(new T.ShapeGeometry(fs),M('#ffffff',{map:siding,roughness:.72}));facade.position.z=2.03;facade.castShadow=facade.receiveShadow=true;S.add(facade);
 const is=new T.Shape();is.moveTo(-4,0);is.lineTo(4,0);is.lineTo(4,3.1);is.lineTo(-4,3.1);is.lineTo(-4,0);is.holes.push(doorHole());
 const inner=new T.Mesh(new T.ShapeGeometry(is),M('#efeeea',{roughness:.85}));inner.position.z=1.97;inner.rotation.y=PI;inner.castShadow=true;S.add(inner);
 /* corner boards and the frieze band */
 box(.16,4.2,.06,trim,-5.6,1.5,2.06);box(.16,4.2,.06,trim,5.6,1.5,2.06);
 /* door jambs, casing and the glowing transom */
 box(.05,2.2,.1,trim,-.525,1.1,2);box(.05,2.2,.1,trim,.525,1.1,2);box(1.1,.05,.1,trim,0,2.225,2);
 box(.14,2.36,.05,trim,-.6,1.18,2.07);box(.14,2.36,.05,trim,.6,1.18,2.07);box(1.36,.16,.06,trim,0,2.42,2.07);
 box(1.36,.42,.05,trim,0,2.73,2.06);
 const transomTex=ctex(512,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let i=0;i<3;i++){const x=16+i*(w-32)/3+6,gr=g.createRadialGradient(x+76,h/2,4,x+76,h/2,110);gr.addColorStop(0,'#fff1d6');gr.addColorStop(1,'#d9a868');g.fillStyle=gr;g.fillRect(x,14,(w-32)/3-12,h-28)}});
 const transom=new T.Mesh(new T.PlaneGeometry(1.2,.3),new T.MeshStandardMaterial({color:'#000',emissive:'#fff',emissiveMap:transomTex,emissiveIntensity:.9,roughness:.2}));transom.position.set(0,2.73,2.09);S.add(transom);

 /* the front door: honey wood, six-pane window, shelf and two tall panels */
 const panes=(g,w,h,glass)=>{const wx=64,wy=64,ww=w-128,wh=h*.28,bar=14,pw=(ww-2*bar)/3,ph=(wh-bar)/2;
  for(let r=0;r<2;r++)for(let c=0;c<3;c++){const px=wx+c*(pw+bar),py=wy+r*(ph+bar);if(glass){const gr=g.createLinearGradient(px,py,px+pw,py+ph);gr.addColorStop(0,'#eaf3f7');gr.addColorStop(1,'#9dbccd');g.fillStyle=gr}else g.fillStyle='#fff';g.fillRect(px,py,pw,ph)}return wy+wh};
 const doorFace=ctex(512,1126,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#a9642f');gr.addColorStop(.5,'#c98a4c');gr.addColorStop(1,'#a8622f');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let k=0;k<120;k++){g.strokeStyle=`rgba(90,42,12,${.04+rnd()*.08})`;g.lineWidth=1+rnd()*2.5;const x=rnd()*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rnd()*20-10,h*.3,x+rnd()*20-10,h*.7,x+rnd()*8-4,h);g.stroke()}
  g.fillStyle='#6e3a17';g.fillRect(52,52,w-104,h*.28+24);
  const sy=panes(g,w,h,true)+38;
  g.fillStyle='#8f4d22';g.fillRect(40,sy,w-80,24);g.fillStyle='rgba(255,220,180,.25)';g.fillRect(40,sy,w-80,4);
  for(let x=52;x<w-60;x+=30){g.fillStyle='#7a3f1a';g.fillRect(x,sy+24,18,16)}
  const py0=sy+84,ph0=h-py0-64,pw=w/2-84;
  for(const px of[60,w/2+24]){g.strokeStyle='rgba(70,32,10,.7)';g.lineWidth=9;g.strokeRect(px,py0,pw,ph0);g.strokeStyle='rgba(255,215,170,.28)';g.lineWidth=3;g.strokeRect(px+11,py0+11,pw-22,ph0-22);g.fillStyle='rgba(255,230,200,.06)';g.fillRect(px+14,py0+14,pw-28,ph0-28)}});
 const doorGlow=ctex(512,1126,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);panes(g,w,h,false)});
 const faceM=new T.MeshStandardMaterial({map:doorFace,roughness:.42,emissive:'#ffdcae',emissiveMap:doorGlow,emissiveIntensity:.35});
 const edgeM=M('#a35f2e',{roughness:.5});
 const frontHinge=new T.Group();frontHinge.position.set(-.5,0,2);S.add(frontHinge);
 const frontLeaf=new T.Mesh(new T.BoxGeometry(.99,2.19,.05),[edgeM,edgeM,edgeM,edgeM,faceM,faceM]);frontLeaf.position.set(.495,1.095,0);frontLeaf.castShadow=frontLeaf.receiveShadow=true;frontHinge.add(frontLeaf);
 box(.05,.34,.025,black,.88,1.0,.04,frontHinge);box(.12,.025,.03,black,.84,1.06,.065,frontHinge);
 const bolt=new T.Mesh(new T.CylinderGeometry(.022,.022,.03,16),black);bolt.rotation.x=PI/2;bolt.position.set(.88,1.24,.045);frontHinge.add(bolt);

 /* wall lanterns, mailbox and doormat */
 const lampGlass=M('#ffe6b5',{emissive:'#ffc979',emissiveIntensity:1.2,roughness:.25});
 for(const sx of[-1,1]){const lg=new T.Group();lg.position.set(sx*1.0,1.95,2.16);S.add(lg);
  box(.22,.05,.22,black,0,.19,0,lg);box(.15,.3,.15,lampGlass,0,0,0,lg,false);
  for(const a of[-1,1])for(const b of[-1,1])box(.022,.32,.022,black,a*.082,0,b*.082,lg);
  box(.2,.04,.2,black,0,-.17,0,lg);box(.05,.12,.08,black,0,.02,-.11,lg);
  const pl=new T.PointLight('#ffc477',.55,3.4);pl.position.set(sx*1.0,1.9,2.45);S.add(pl)}
 box(.3,.36,.11,black,-1.25,1.25,2.09);box(.28,.04,.13,black,-1.25,1.44,2.1);
 box(.3,.22,.04,M('#3b2f28',{roughness:.6}),-1.25,1.72,2.06);
 box(1.12,.02,.64,M('#262220',{roughness:1}),0,.01,2.5);box(.96,.022,.5,M('#8b6b44',{roughness:1}),0,.012,2.5,S,false);

 /* windows either side: white frames, four panes of dark glass */
 const glassM=M('#22303a',{roughness:.06,metalness:.6,envMapIntensity:1.3});
 for(const sx of[-1,1]){const x=sx*3.95;
  box(1.74,1.84,.08,trim,x,1.65,2.06);
  const gl=new T.Mesh(new T.PlaneGeometry(1.52,1.62),glassM);gl.position.set(x,1.65,2.105);S.add(gl);
  box(.05,1.62,.04,trim,x,1.65,2.12);box(1.52,.06,.04,trim,x,1.65,2.12);
  box(1.95,.06,.16,trim,x,.7,2.12);box(1.9,.12,.06,trim,x,2.62,2.07)}

 /* porch deck, steps, columns, railings, ceiling and roof */
 const plank=ctex(512,512,(g,w,h)=>{for(let x=0;x<w;x+=64){g.fillStyle=`hsl(14 ${46+rnd()*10}% ${31+rnd()*6}%)`;g.fillRect(x,0,64,h);for(let k=0;k<26;k++){g.strokeStyle=`rgba(40,14,4,${.06+rnd()*.1})`;g.lineWidth=.8+rnd()*1.6;const xx=x+rnd()*64;g.beginPath();g.moveTo(xx,0);g.bezierCurveTo(xx+rnd()*6-3,h*.33,xx+rnd()*6-3,h*.66,xx+rnd()*4-2,h);g.stroke()}g.fillStyle='rgba(20,8,2,.6)';g.fillRect(x,0,2,h);g.fillStyle='rgba(255,225,200,.14)';g.fillRect(x+2,0,1,h)}},[11.2/1.2,3/2.4]);
 const deckTop=M('#ffffff',{map:plank,roughness:.4,envMapIntensity:.7});
 const deck=new T.Mesh(new T.BoxGeometry(11.2,.6,3),[trim,trim,deckTop,trim,trim,trim]);deck.position.set(0,-.3,3.53);deck.castShadow=deck.receiveShadow=true;S.add(deck);
 const tread=M('#7b3b22',{roughness:.45}),riser=M('#efece6',{roughness:.6});
 for(let i=0;i<3;i++){const top=-.15*(i+1),hgt=.6+top,z=5.03+.34*i+.17;const st=new T.Mesh(new T.BoxGeometry(3.4,hgt,.34),[riser,riser,tread,riser,riser,riser]);st.position.set(0,-.6+hgt/2,z);st.castShadow=st.receiveShadow=true;S.add(st)}
 for(const sx of[-1,1]){const x=sx*2.6,z=4.62;
  box(.62,.98,.62,trim,x,.49,z);box(.72,.08,.72,trim,x,1.02,z);box(.72,.08,.72,trim,x,.04,z);
  const sh=new T.Mesh(new T.CylinderGeometry(.19,.26,1.78,4,1),trimFlat);sh.rotation.y=PI/4;sh.position.set(x,1.95,z);sh.castShadow=sh.receiveShadow=true;S.add(sh);
  box(.5,.08,.5,trim,x,2.88,z);box(.62,.1,.62,trim,x,2.96,z)}
 box(11.4,.34,.42,trim,0,3.18,4.62);
 const bal=new T.InstancedMesh(new T.BoxGeometry(.045,.76,.045),trim,44);let bi=0;
 for(const sx of[-1,1]){const x0=sx*2.95,x1=sx*5.5,cx=(x0+x1)/2,len=Math.abs(x1-x0);
  box(len,.07,.13,trim,cx,.93,4.62);box(len,.06,.09,trim,cx,.12,4.62);box(.16,1,.16,trim,sx*5.55,.5,4.62);
  for(let k=0;k<22;k++){dm.position.set(x0+(x1-x0)*(k+.5)/22,.52,4.62);dm.updateMatrix();bal.setMatrixAt(bi++,dm.matrix)}}
 bal.castShadow=true;bal.receiveShadow=true;S.add(bal);
 const ceilWood=ctex(512,512,(g,w,h)=>{for(let y=0;y<h;y+=42){g.fillStyle=`hsl(30 ${52+rnd()*10}% ${50+rnd()*7}%)`;g.fillRect(0,y,w,42);for(let k=0;k<14;k++){g.strokeStyle=`rgba(120,62,20,${.05+rnd()*.08})`;g.lineWidth=1+rnd()*1.5;const yy=y+rnd()*42;g.beginPath();g.moveTo(0,yy);g.bezierCurveTo(w*.33,yy+rnd()*6-3,w*.66,yy+rnd()*6-3,w,yy+rnd()*4-2);g.stroke()}g.fillStyle='rgba(70,35,10,.35)';g.fillRect(0,y,w,2)}},[4,1.2]);
 const pceil=new T.Mesh(new T.PlaneGeometry(11.2,2.6),M('#ffffff',{map:ceilWood,roughness:.6}));pceil.rotation.x=PI/2;pceil.position.set(0,2.99,3.33);S.add(pceil);
 for(const x of[-1.6,1.6]){const d=new T.Mesh(new T.CircleGeometry(.09,24),new T.MeshBasicMaterial({color:'#fff6e3'}));d.rotation.x=PI/2;d.position.set(x,2.985,3.3);S.add(d)}
 const porchLamp=new T.PointLight('#ffe3bd',.45,7);porchLamp.position.set(0,2.8,3.4);S.add(porchLamp);
 const roof=box(11.8,.2,3.9,M('#3d4146',{roughness:.85}),0,3.72,3.55);roof.rotation.x=.28;
 box(11.8,.22,.06,trim,0,3.24,5.38);

 /* garden: bushes along the porch and a few trees */
 const leafM=M('#3e6a2c',{roughness:.9,flatShading:true}),leafM2=M('#4d7a33',{roughness:.9,flatShading:true});
 const lumpy=(r,det)=>{const g=new T.IcosahedronGeometry(r,det),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.13*Math.sin(x*7.3+y*4.1)*Math.cos(z*6.7-y*3.3);p.setXYZ(i,x*k,y*k*.85,z*k)}g.computeVertexNormals();return g};
 const bush=(x,z,r,m)=>{const o=new T.Mesh(lumpy(r,2),m);o.position.set(x,-.6+r*.7,z);o.castShadow=o.receiveShadow=true;S.add(o)};
 for(const sx of[-1,1]){bush(sx*3.35,5.45,.5,leafM);bush(sx*4.2,5.4,.68,leafM2);bush(sx*5.15,5.5,.58,leafM)}
 const tree=(x,z,s)=>{box(.26*s,2.2*s,.26*s,M('#5b4231',{roughness:.9}),x,-.6+1.1*s,z);const f=new T.Mesh(lumpy(1.6*s,1),leafM2);f.position.set(x,-.6+2.9*s,z);f.castShadow=true;S.add(f)};
 tree(-8.6,5.2,1.3);tree(9.2,6.6,1.5);tree(-12.5,.5,1.7);tree(12.8,-.5,1.4);tree(-6.8,11,1.1);tree(7.4,12,1.2);

 /* daylight on the front of the house */
 const front=new T.DirectionalLight('#fff3e2',1.05);front.position.set(5,9,14);front.target.position.set(0,0,3);S.add(front,front.target);
 front.castShadow=true;front.shadow.mapSize.set(2048,2048);Object.assign(front.shadow.camera,{left:-9,right:9,top:8,bottom:-6,near:1,far:40});front.shadow.bias=-.0004;front.shadow.normalBias=.02;


 /* ================= polish: contact shadows, sky, glass sheen, gutters, lantern glow ================= */
 const softDot=ctex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(0,0,0,.6)');gr.addColorStop(.6,'rgba(0,0,0,.25)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const contact=(x,z,sx,sz)=>{const m=new T.Mesh(new T.PlaneGeometry(sx,sz),new T.MeshBasicMaterial({map:softDot,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(x,-.575,z);S.add(m)};
 contact(0,5.5,11.6,1.5);
 for(const sx of[-1,1]){contact(sx*2.6,4.62,1.3,1.3);contact(sx*5.5,4.62,1.1,1.1)}
 for(let i=0;i<3;i++)contact(0,5.1+.34*i,3.6,.5);
 for(const sx of[-1,1])for(const [bx,bz,bs] of[[3.35,5.45,.5],[4.2,5.4,.68],[5.15,5.5,.58]])contact(sx*bx,bz,bs*2.4,bs*2.4);

 const cloudTex=ctex(256,128,(g,w,h)=>{for(let i=0;i<16;i++){const x=w*.15+rnd()*w*.7,y=h*.5+(rnd()-.5)*h*.35,r=h*(.16+rnd()*.18);const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}});
 for(const [x,y,z,sc] of[[-22,24,-30,16],[14,28,-38,20],[-4,32,-48,22],[30,20,-22,14],[-34,18,-12,12]]){const sp=new T.Sprite(new T.SpriteMaterial({map:cloudTex,transparent:true,depthWrite:false,opacity:.9}));sp.position.set(x,y,z);sp.scale.set(sc,sc*.5,1);S.add(sp)}

 const glowTex=ctex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,214,150,.6)');gr.addColorStop(.3,'rgba(255,190,110,.18)');gr.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 for(const sx of[-1,1]){const gl=new T.Sprite(new T.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));gl.position.set(sx*1.0,1.95,2.7);gl.scale.set(.7,.7,1);gl.material.opacity=.55;S.add(gl)}

 const sheenTex=ctex(256,256,(g,w,h)=>{g.fillStyle='rgba(255,255,255,0)';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(.38,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.42)');gr.addColorStop(.62,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 for(const sx of[-1,1]){const sh2=new T.Mesh(new T.PlaneGeometry(1.52,1.62),new T.MeshBasicMaterial({map:sheenTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sh2.position.set(sx*3.95,1.65,2.135);S.add(sh2)}

 const gutterM=M('#cfd3d8',{metalness:.7,roughness:.35});
 box(11.4,.14,.22,gutterM,0,3.12,5.46);
 for(const x of[-5.2,5.2])box(.1,3.2,.1,gutterM,x,1.5,5.55);

 /* on phones and small screens, drop the extra point and spot lights (the sun and the daylight still light everything) */
 if(LOW)S.traverse(o=>{if(o.isPointLight||o.isSpotLight)o.visible=false});

 /* ================= camera, tweens and the render loop ================= */
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const PORCH=V(0,1.3,8.4),PORCH_LOOK=V(0,1.32,2),START=V(0,1.55,.1),START_LOOK=V(0,1.12,-11),FR=V(0,1.88,-11);
 const look=PORCH_LOOK.clone();cam.position.copy(PORCH);
 const tws=[];const ease=e=>e<.5?2*e*e:1-(-2*e+2)**2/2;
 const tween=(d,fn,done)=>tws.push({s:performance.now(),d:matchMedia('(prefers-reduced-motion: reduce)').matches?1:d,fn,done});
 const camTo=(p,l,d,done,bob)=>{const p0=cam.position.clone(),l0=look.clone();tween(d,k=>{cam.position.lerpVectors(p0,p,k);if(bob)cam.position.y+=Math.sin(k*PI*5)*.022*(1-k);look.lerpVectors(l0,l,k)},done)};
 const spin=(o,to,d)=>{const r0=o.rotation.y;let dr=((to-r0+PI)%(2*PI)+2*PI)%(2*PI)-PI;tween(d,k=>o.rotation.y=r0+dr*k)};
 const swing=(h,a,d)=>{const a0=h.rotation.y;tween(d,k=>h.rotation.y=a0+(a-a0)*k)};
 /* outside light up and room sun down on the porch; the reverse inside */
 let mode=1;const setMode=k=>{mode=k;front.intensity=1.05*k;sun.intensity=1.25-.6*k;porchLamp.intensity=.45*k};setMode(1);
 const modeTo=(k,d)=>{const m0=mode;tween(d,e=>setMode(m0+(k-m0)*e))};

 let hover=null,seatC=null,clock=0,baseFov=52,zf=1,panX=0,panTarget=0;
 const UP=new T.Vector3(0,1,0);
 function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;baseFov=w/h<1?70:52}
 const ro=new ResizeObserver(size);ro.observe(cv);
 let lastDraw=0;
function frame(now){
  requestAnimationFrame(frame);
  for(let i=tws.length-1;i>=0;i--){const t=tws[i],e=Math.min(1,(now-t.s)/t.d);t.fn(ease(e));if(e>=1){tws.splice(i,1);t.done&&t.done()}}
  clock=now/1000;
  if(hover&&hover.userData.ci!==undefined&&state.scene==='room'){hover.rotation.y=hover.userData.rot+Math.sin(clock*3.2)*.2;ring.material.opacity=.55+Math.sin(clock*5)*.3}
  const seated=state.scene==='seated'||state.scene==='viewing';
  frames.forEach(f=>{f.position.y=1.9+(state.scene==='seated'?Math.sin(clock*1.4+f.userData.fi*1.1)*.014:0);const tgt=seated&&hover===f?1.08:1;f.scale.setScalar(f.scale.x+(tgt-f.scale.x)*.15);f.userData.spot.intensity+=((seated?(hover===f?2.2:1.1):.4)-f.userData.spot.intensity)*.08});
  if(state.scene!=='bye'&&(!LOW||now-lastDraw>33)){lastDraw=now;cam.fov=baseFov*zf;cam.updateProjectionMatrix();if(!canPan())panTarget=0;panX+=((canPan()?panTarget:0)-panX)*.12;const dv=look.clone().sub(cam.position).applyAxisAngle(UP,panX);cam.lookAt(cam.position.clone().add(dv));R.render(S,cam)}
 }
 requestAnimationFrame(frame);

 /* pointing: the front door outside, chairs and the exit inside, frames once seated */
 const ray=new T.Raycaster(),ptr=new T.Vector2(),tip=$('tip');
 const pickables=()=>state.scene==='porch'?[frontLeaf]:state.scene==='room'?[...chairs.filter(c=>c.userData.sit),leaf]:state.scene==='seated'?[...frames,leaf]:[];
 function pick(e){
  /* the front door is judged by its closed outline on screen, so it opens only while the pointer is over the door and does not flicker as it swings */
  if(state.scene==='porch'){const cr=cv.getBoundingClientRect();const xs=[],ys=[];
   for(const [x,y] of [[-.5,0],[.49,0],[-.5,2.19],[.49,2.19]]){const v=new T.Vector3(x,y,2).project(cam);xs.push((v.x+1)/2*cr.width);ys.push((1-v.y)/2*cr.height)}
   const px=e.clientX-cr.left,py=e.clientY-cr.top;
   return px>=Math.min(...xs)&&px<=Math.max(...xs)&&py>=Math.min(...ys)&&py<=Math.max(...ys)?frontLeaf:null}
  const r=cv.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,cam);
  /* the nearest thing the pointer really touches decides: a chair, the table or a wall in front of a door blocks it */
 const inSeat=(o)=>{for(let x=o;x;x=x.parent)if(x===seatC)return true;return false};
  const hits=ray.intersectObjects(S.children,true).filter(h=>h.object!==ring&&!inSeat(h.object));
  const rootOf=(obj)=>{let o=obj;while(o&&o.userData.ci===undefined&&o.userData.fi===undefined&&o!==leaf&&o!==frontLeaf)o=o.parent;return o};
  /* seated: the frames are read over the table and chairs, so only the exit door is blocked by what is in front of it */
  if(state.scene==='seated'){const first=hits[0]?rootOf(hits[0].object):null;if(first===leaf)return leaf;
   for(const h of hits){const r=rootOf(h.object);if(r&&r.userData.fi!==undefined)return r}return null}
  const hit=hits[0];if(!hit)return null;
  const o=rootOf(hit.object);
  return o&&pickables().includes(o)?o:null}
 let doorT=0;
 function setHover(o,e){
  if(hover&&hover!==o&&hover.userData.ci!==undefined)hover.rotation.y=hover.userData.rot;
  const was=hover;hover=o;
  if(was===leaf&&o!==leaf){clearTimeout(doorT);api.exitOut()}
  if(was===frontLeaf&&o!==frontLeaf)api.frontOut();
  cv.style.cursor=o?'pointer':'';
  ring.visible=!!(o&&o.userData.ci!==undefined);if(ring.visible)ring.position.set(o.position.x,.006,o.position.z);
  /* the door opens only after a short steady hover, so brushing past it does not open it */
  if(o===leaf&&(state.scene==='room'||state.scene==='seated')){clearTimeout(doorT);doorT=setTimeout(()=>{if(hover===leaf)api.exitIn()},250)}
  if(o===frontLeaf&&state.scene==='porch')api.frontIn();
  tip.classList.toggle('on',!!o);
  if(o&&e){tip.textContent=o===frontLeaf?'Step inside':o===leaf?'Exit door: stay a moment to leave':o.userData.ci!==undefined?'Take a seat':'View '+projects[o.userData.fi].title;tip.style.left=e.clientX+'px';tip.style.top=e.clientY+'px'}
 }
 cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const o=pick(e);if(o!==hover)setHover(o,e);else if(o){tip.style.left=e.clientX+'px';tip.style.top=e.clientY+'px'}});
 cv.addEventListener('pointerleave',()=>setHover(null));
/* seated: drag anywhere on the room (frames included) to turn the view left or right, so you can see the other side and the door */
 let dragged=false,sw=null;
 const canPan=()=>['room','seated','standing'].includes(state.scene);
 cv.addEventListener('pointerdown',e=>{dragged=false;if(!canPan())return;sw={x:e.clientX,y:e.clientY,pan0:panTarget}});
 cv.addEventListener('pointermove',e=>{if(!sw||!canPan())return;const dx=e.clientX-sw.x;if(Math.abs(dx)>6)dragged=true;if(dragged)panTarget=Math.max(-1.1,Math.min(1.1,sw.pan0-dx*.004))});
 cv.addEventListener('pointerup',()=>{sw=null});cv.addEventListener('pointercancel',()=>{sw=null});
 cv.addEventListener('click',e=>{if(dragged){dragged=false;return}const o=pick(e);if(!o)return;
  if(o===frontLeaf)return api.enter();
  setHover(null);
  if(o===leaf)return leave();
  if(o.userData.ci!==undefined)return api.sit(o.userData.ci);
  if(o.userData.fi!==undefined){state.idx=o.userData.fi;setScene('viewing')}});

 /* how far to zoom in once seated: enough that all five frames fit the screen width, never more than the desktop zoom */
 /* the frames' width grows with how many there are, so the fit widens with them (5 frames fit exactly as before) */
 const FIT=.32*((projects.length-1)/2*.78+.32)/(2*.78+.32);
 const seatZoom=()=>{const asp=cv.clientWidth/Math.max(1,cv.clientHeight);const need=2*Math.atan(FIT/asp)*180/PI;return Math.min(1,Math.max(.58,need/(asp<1?70:52)))};

 const api={
  /* stand outside on the path, everything back in its place */
  toPorch(){tws.length=0;clearTimeout(api.t);chairs.forEach(c=>{c.position.copy(c.userData.home);c.rotation.y=c.userData.rot});hinge.rotation.y=0;frontHinge.rotation.y=0;zf=1;cam.position.copy(PORCH);look.copy(PORCH_LOOK);setMode(1);seatC=null;setHover(null)},
  toRoom(){tws.length=0;frontHinge.rotation.y=0;cam.position.copy(START);look.copy(START_LOOK);setMode(0)},
  frontIn(){swing(frontHinge,1.2,900);$('hint').textContent='The door is open: click it to step inside'},
  frontOut(){clearTimeout(api.t);if(state.scene==='porch'){swing(frontHinge,0,700);$('hint').textContent=hintText[0]}},
  /* walk up the steps, through the front door and into the room */
  enter(){
   if(state.scene!=='porch')return;clearTimeout(api.t);state.scene='entering';document.body.dataset.s='entering';setHover(null);steps(1);$('hint').textContent='Stepping inside…';
   swing(frontHinge,1.4,700);
   camTo(V(0,1.5,3.7),V(0,1.42,-4),1700,()=>{modeTo(0,1500);camTo(START,START_LOOK,1500,()=>{setScene('room')},true)},true);
  },
  /* walk to the chair, it rolls back for you, you sit and it turns you to face the frames */
  sit(ci){
   if(state.scene!=='room')return;
   const c=chairs[ci],u=c.userData;seatC=c;state.scene='sitting';document.body.dataset.s='sitting';$('hint').textContent='Walking to your seat…';
   const out=u.home.clone().addScaledVector(u.fwd,-.55);
   const standAt=u.home.clone().addScaledVector(u.fwd,-1.35);standAt.y=1.62;
   tween(1000,k=>c.position.lerpVectors(u.home,out,k));spin(c,u.rot,500);
   camTo(standAt,V(u.home.x,.75,u.home.z).addScaledVector(u.fwd,.6),1600,()=>{
    $('hint').textContent='Sitting down…';
    /* on a tall phone screen, sit the view higher and a little further back so the chair beside you and the table don't fill the picture */
    const tall=cv.clientWidth/Math.max(1,cv.clientHeight)<1;
    const seat=out.clone().add(V(0,1.15+(tall?.45:0),.06));if(tall)seat.addScaledVector(u.fwd,-.3);
    spin(c,PI,1300);const zT=seatZoom();tween(1500,k=>zf=1-(1-zT)*k);
    camTo(seat,FR,1500,()=>setScene('seated'));
   },true);
  },
  stand(done){
   const c=seatC;state.scene='standing';document.body.dataset.s='standing';
   const z0=zf;tween(1200,k=>zf=z0+(1-z0)*k);
   camTo(START,START_LOOK,1500,()=>{seatC=null;done?done():setScene('room')},true);
   if(c){const u=c.userData,p0=c.position.clone();tween(1300,k=>c.position.lerpVectors(p0,u.home,k));spin(c,u.rot,1300)}
  },
  exitIn(){swing(hinge,1.15,800);clearTimeout(api.t);$('hint').textContent='The exit door is open: stay a moment to step out';api.t=setTimeout(leave,1400)},
  exitOut(){clearTimeout(api.t);if(state.scene==='room'||state.scene==='seated'){swing(hinge,0,700);$('hint').textContent=state.scene==='room'?hintText[2]:''}},
  /* the exit swings open and you walk out through it */
  leaveRoom(done){
   clearTimeout(api.t);setHover(null);swing(hinge,1.4,900);
   camTo(V(2.85,1.62,-8.6),V(2.85,1.45,-14),1500,()=>camTo(V(2.85,1.62,-12.6),V(2.85,1.45,-15),1100,done),true);
  }
 };
 return api;
}
