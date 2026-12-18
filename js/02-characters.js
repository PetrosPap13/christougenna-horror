function person(o){
  const g=new THREE.Group(),body=new THREE.Group(),U={body},up=new THREE.Group();U.up=up;body.add(up);g.add(body);const F=o.fat||1;if(o.elf){o.pants=0x3b4f66;o.glove=0xffd23a}
  const cyl=(rt,rb,h,c,y,p)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,16),M(c));m.position.y=y;(p||up).add(m);return m};
  const sph=(r,c,x,y,z,sx,sy,sz,p)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),M(c));m.position.set(x,y,z);m.scale.set(sx||1,sy||1,sz||1);(p||up).add(m);return m};
  cyl(.17*F,.16*F,.2,o.pants,.95);
  const torso=new THREE.Group();torso.position.y=.92;up.add(torso);U.torso=torso;torso.scale.set(F,1,F*.9);
  cyl(.2,.165,.6,o.coat,.3,torso);sph(.2,o.coat,0,.58,0,1.15,.4,.7,torso);
  if(o.trim)cyl(.172,.172,.07,o.trim,.03,torso);if(o.gen){[-1,1].forEach(x=>{const e=new THREE.Mesh(new THREE.BoxGeometry(.13,.025,.08),M(0xd4af37));e.position.set(x*.2,.64,0);torso.add(e);sph(.016,0xd4af37,x*.07,.4,.185,1,1,.5,torso);sph(.016,0xd4af37,x*.07,.3,.185,1,1,.5,torso)})}
  if(o.belt){cyl(.172,.172,.06,0x151515,.12,torso);sph(.03,0xd4af37,0,.12,.178,1,.8,.3,torso)}
  cyl(.115,.14,.06,o.coat,.62,torso);sph(.012,0x999999,0,.3,.185,1,22,.5,torso);[-1,1].forEach(x=>sph(.06,o.coat,x*.11,.12,.175,1,.7,.25,torso));
  if(o.pack){sph(.17,o.pack,0,.38,-.2,1,1.2,.55,torso);[-1,1].forEach(x=>sph(.03,0x222222,x*.1,.45,.1,.5,6,.4,torso))}
  if(o.santa){sph(.1,0x8a9099,0,1.57,.1,1,1.3,.9);[-1,1].forEach(x=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.04,10,8),new THREE.MeshBasicMaterial({color:x<0?0xffc000:0x6a0000,fog:false}));e.position.set(x*.055,1.745,.138);e.scale.setScalar(x<0?1.6:.8);up.add(e);});
   sph(.07,0x0a0a0c,0,1.66,.14,1,.25,.3);for(let i=-4;i<=4;i++)sph(.006,0x9aa0a8,i*.02,1.66,.152,1,6,.4);
   sph(.3,0x3a2a1c,.08,.5,-.3,1,1.3,.9,torso)}
  if(F>1)sph(.22,o.coat,0,.24,.13,1.1,1,1,torso);
  cyl(.045,.05,.1,o.skin,1.56);sph(.14,o.skin,0,1.72,0,1,1.1,1.05);sph(.025,o.skin,0,1.7,.14,1,1,1.4);
  [-1,1].forEach(x=>{if(!o.mask)sph(.03,0xeeeae0,x*.055,1.74,.122);sph(.022,o.mask?0xff1a1a:0x1a1410,x*.055,1.74,.13);sph(.03,o.skin,x*.14,1.72,0);if(!o.mask)sph(.02,0x1a120c,x*.055,1.777,.125,1.8,.35,.6)});if(!o.santa&&!o.mask)sph(.03,0x6a2a2a,0,1.665,.125,1.6,.3,.5);
  if(o.hair)sph(.15,o.hair,0,1.78,-.02,1,.95,1.05);
  if(o.beanie){sph(.155,o.beanie,0,1.83,0,1,.7,1.05);cyl(.158,.158,.05,o.beanie,1.78);sph(.045,0xf2f2f2,0,1.93,0)}
  if(o.elf){sph(.155,0x3a6ea5,0,1.82,0,1,.55,1.05);cyl(.16,.16,.04,0x2d5885,1.77);const br=new THREE.Mesh(new THREE.BoxGeometry(.2,.02,.12),M(0x2d5885));br.position.set(0,1.78,.16);up.add(br);const ap=new THREE.Mesh(new THREE.BoxGeometry(.34,.46,.02),M(0xf2f2ea));ap.position.set(0,.3,.18);torso.add(ap);const bib=new THREE.Mesh(new THREE.BoxGeometry(.22,.2,.02),M(0xf2f2ea));bib.position.set(0,.62,.17);torso.add(bib)}
  if(o.santa){
    if(!o.gen){const h=new THREE.Mesh(new THREE.ConeGeometry(.16,.36,12),M(0xff3b5c));h.position.set(0,2.04,-.05);h.rotation.x=-.35;up.add(h);cyl(.165,.165,.06,0xf2f2f2,1.88);sph(.05,0xf2f2f2,0,2.22,-.15)}
    sph(.12,0xf0f0f0,0,1.62,.09,1,1.2,.8);sph(.08,0xf0f0f0,0,1.7,.13,1.6,.4,.6);
  }
  if(o.gen){cyl(.17,.17,.09,0x3d4a2c,1.86);cyl(.2,.16,.13,0x3d4a2c,1.96);cyl(.173,.173,.025,0xd4af37,1.82);const bm=new THREE.Mesh(new THREE.BoxGeometry(.26,.02,.15),M(0x151a10));bm.position.set(0,1.83,.17);up.add(bm);sph(.03,0xd4af37,0,1.93,.19,1,1,.5)}
  const tw=(x,y,pp)=>{const p=new THREE.Group();p.position.set(x,y,0);(pp||body).add(p);return p};
  const leg=x=>{const t=tw(x,.92),k=new THREE.Group();k.position.y=-.46;t.add(k);
    cyl(.075,.06,.46,o.pants,-.23,t);sph(.06,o.pants,0,-.46,0,1,1,1,t);cyl(.06,.045,.44,o.pants,-.22,k);
    const f=new THREE.Mesh(new THREE.BoxGeometry(.09,.07,.26),M(o.boots));f.position.set(0,-.46,.05);k.add(f);{const so=new THREE.Mesh(new THREE.BoxGeometry(.1,.025,.29),M(0x0a0a0a));so.position.set(0,-.475,.05);k.add(so);const tc=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),M(o.boots));tc.position.set(0,-.455,.17);tc.scale.set(1,.7,1);k.add(tc);const lc=new THREE.Mesh(new THREE.BoxGeometry(.045,.01,.11),M(0xd8d8d0));lc.position.set(0,-.42,.07);k.add(lc);cyl(.062,.062,.05,o.boots,-.4,k)}return[t,k]};
  [U.tL,U.kL]=leg(-.09*F);[U.tR,U.kR]=leg(.09*F);
  const arm=x=>{const a=tw(x,1.45,up),e=new THREE.Group();e.position.y=-.3;a.add(e);
    sph(.06,o.coat,0,0,0,1,1,1,a);cyl(.052,.046,.3,o.coat,-.15,a);cyl(.046,.036,.28,o.coat,-.14,e);sph(.04,o.glove,0,-.3,0,1,1,1,e);for(let q=-1;q<=1;q++)sph(.014,o.santa?0x2a2220:o.glove,q*.02,o.santa?-.41:-.345,.012,1,o.santa?9:2.4,1,e);sph(.016,o.glove,x<0?.04:-.04,-.31,.015,1,1.8,1,e);cyl(.048,.048,.035,o.glove,-.27,e);if(o.santa&&x>0){const bl=new THREE.Mesh(new THREE.BoxGeometry(.035,.55,.012),new THREE.MeshStandardMaterial({color:0xcfd6dc,metalness:.9,roughness:.25}));bl.position.set(0,-.62,.07);bl.rotation.x=-.9;e.add(bl)}return[a,e]};
  [U.aL,U.eL]=arm(-.25*F);[U.aR,U.eR]=arm(.25*F);
  const bl=new THREE.Mesh(new THREE.CircleGeometry(.5,16),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.3}));bl.rotation.x=-Math.PI/2;bl.position.y=.03;g.add(bl);
  g.userData=U;g.scale.setScalar(o.s||1);scene.add(g);return g;
}
function walk(h,ph,amt){
  const U0=h.userData;U0.aL.rotation.z=0;U0.aR.rotation.z=0;const U=h.userData,s=Math.sin(ph),c=Math.cos(ph),a=amt;
  U.tL.rotation.x=s*.85*a;U.tR.rotation.x=-s*.85*a;
  U.kL.rotation.x=(Math.max(0,-c)*1.25+Math.max(0,s)*.15)*a;U.kR.rotation.x=(Math.max(0,c)*1.25+Math.max(0,-s)*.15)*a;
  U.aL.rotation.x=-s*.95*a;U.aR.rotation.x=s*.95*a;
  const el=-.25-a*(.75+.25*Math.abs(s));U.eL.rotation.x=el;U.eR.rotation.x=el;
  U.torso.rotation.y=-s*.16*a;U.lean=a*.1;U.body.position.y=Math.abs(s)*.05*a;
}
const player=person({coat:0x2f8bff,pants:0x3a3f6b,skin:0xe3b896,boots:0x2a1c12,glove:0x222222,hair:0x3a2a1c,beanie:0xff9f1c,belt:1,pack:0x3a3a2a});
const knife=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,.26),M(0xcfd4da));knife.position.set(0,-.32,.12);player.userData.eR.add(knife);var PRH=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.75,8),M(0x7a8088));PRH.rotation.x=Math.PI/2;PRH.position.set(0,-.3,.22);PRH.visible=false;player.userData.eR.add(PRH);
const santa=person({coat:0x3f4d2e,pants:0x2f3a25,skin:0xd8c8bc,boots:0x0e0e0e,glove:0x0e0e0e,trim:0xd4af37,belt:1,mask:1,santa:1,gen:1,s:1.9,fat:1.7});
const spot=new THREE.SpotLight(0xfff0d0,1.8,28,.55,.5);spot.position.set(.2,1.5,.3);santa.add(spot);spot.target.position.set(0,.8,9);santa.add(spot.target);
const elves=[0,1,2,3].map(i=>{const g=person({coat:0x2fd16a,pants:0xff3b5c,skin:0xe3c9a8,boots:0x4a2a1a,glove:0x4a2a1a,hair:0x6a3a1a,elf:1,s:.66});g.userData.eid=i;return{g,wait:0,tgt:null,ph:0,alert:0,dead:false,fall:0,scream:false}});

