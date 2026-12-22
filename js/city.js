// Ночной город с дождём: виден только в лобби (body.lobby)
(()=>{
 const c=document.getElementById('city'),x=c.getContext('2d');
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const back=document.createElement('canvas'),bx=back.getContext('2d');
 let w,h,windows=[],roofs=[],drops=[],last=0;
 const R=(a,b)=>a+Math.random()*(b-a);
 function build(){
  w=c.width=back.width=innerWidth;h=c.height=back.height=innerHeight;windows=[];roofs=[];
  const sky=bx.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#08070e');sky.addColorStop(.65,'#171026');sky.addColorStop(.88,'#24203a');sky.addColorStop(1,'#132019');
  bx.fillStyle=sky;bx.fillRect(0,0,w,h);
  for(const [color,max,lit] of [['#151022',.31,0],['#08070d',.25,1]]){
   for(let px=-10;px<w;){
    const bw=R(48,100),bh=h*(lit&&Math.random()<.2?R(.28,.33):R(.12,max)),top=h-bh;
    bx.fillStyle=color;bx.fillRect(px,top,bw,bh);
    bx.beginPath();
    if(!lit&&Math.random()<.45){bx.moveTo(px+bw*.2,top);bx.lineTo(px+bw/2,top-R(30,90));bx.lineTo(px+bw*.8,top)}
    else{bx.moveTo(px,top);bx.lineTo(px+4,top-14);bx.lineTo(px+10,top);bx.lineTo(px+bw-10,top);bx.lineTo(px+bw-4,top-14);bx.lineTo(px+bw,top)}
    bx.fill();
    if(lit)roofs.push({l:px,r:px+bw,y:top});
    if(lit)for(let wy=top+12;wy<h-10;wy+=18)for(let wx=px+8;wx<px+bw-8;wx+=14)
     if(Math.random()<.07)windows.push({x:wx,y:wy,p:R(0,6.3),g:Math.random()<.3});
    px+=bw+(lit?R(2,34):R(-6,8));
   }
  }
  const fog=bx.createLinearGradient(0,h*.65,0,h);
  fog.addColorStop(0,'transparent');fog.addColorStop(1,'rgba(105,100,140,.2)');
  bx.fillStyle=fog;bx.fillRect(0,h*.65,w,h*.35);
  drops=Array.from({length:Math.min(220,w/6)},()=>({x:R(0,w*1.2),y:R(0,h),l:R(9,22),v:R(520,820)}));
 }
 function draw(t){
  const dt=Math.min(.05,(t-last)/1000||0);last=t;
  x.drawImage(back,0,0);
  for(const q of windows){
   x.globalAlpha=.25+.2*Math.sin(t/1400+q.p);x.fillStyle=q.g?'#a8d17e':'#b993d6';x.fillRect(q.x,q.y,3,6);
  }
  x.globalAlpha=1;x.strokeStyle='rgba(190,185,225,.2)';x.lineWidth=1;x.beginPath();
  for(const p of drops){
   p.y+=p.v*dt;p.x-=p.v*dt*.18;
   if(p.y>h){p.y=-p.l;p.x=R(0,w*1.2)}
   x.moveTo(p.x,p.y);x.lineTo(p.x-p.l*.18,p.y+p.l);
  }
  x.stroke();
  if(!still){heli(t);guard(t)}
 }
 let heliAt=2500,jumpAt=5000,heliDir=1,jumpDir=1,pair=null;
 function heli(t){
  const k=(t-heliAt)/9000;
  if(k<0)return;
  if(k>1){heliAt=t+R(1000,6000);heliDir*=-1;return}
  const px=heliDir>0?-80+(w+160)*k:w+80-(w+160)*k,py=h*.14+Math.sin(t/700)*6,sweep=Math.sin(t/900)*90;
  const g=x.createLinearGradient(px,py,px,h*.8);g.addColorStop(0,'rgba(215,230,200,.2)');g.addColorStop(1,'transparent');
  x.fillStyle=g;x.beginPath();x.moveTo(px,py+8);x.lineTo(px+sweep-60,h*.8);x.lineTo(px+sweep+60,h*.8);x.fill();
  x.save();x.translate(px,py);x.scale(heliDir,1);
  x.fillStyle='#05040a';x.strokeStyle='#8c7ca8';x.lineWidth=1.5;
  x.beginPath();x.ellipse(6,0,22,11,0,0,7);x.rect(-44,-4,34,5);x.rect(-48,-13,6,14);x.fill();x.stroke();
  x.fillStyle='rgba(165,175,190,.45)';x.beginPath();x.moveTo(11,-9);x.quadraticCurveTo(27,-8,28,1);x.lineTo(11,1);x.closePath();x.fill();
  const r=38*Math.abs(Math.cos(t/45))+6;
  x.beginPath();x.moveTo(6-r,-15);x.lineTo(6+r,-15);x.moveTo(6,-15);x.lineTo(6,-10);x.moveTo(-6,16);x.lineTo(24,16);x.stroke();
  x.restore();
 }
 // Ночной страж: сбор из мышей, пробежка, прыжок, распад в стаю
 let next=2500,run=null;
 const bats=Array.from({length:22},()=>({a:R(0,6.3),d:R(30,130),s:R(.6,1.3)}));
 const ease=k=>k*k*(3-2*k);
 function flock(px,py,k,t){
  x.fillStyle='#1c1925';x.strokeStyle='#8f7aae';x.lineWidth=.7;
  for(const q of bats){
   const bx0=px+Math.cos(q.a)*q.d*k,by=py-18+Math.sin(q.a)*q.d*k*.7-k*25,f=Math.sin(t/60+q.a*9)*5,s=q.s;
   x.beginPath();x.moveTo(bx0,by);x.quadraticCurveTo(bx0-6*s,by-f-4,bx0-11*s,by-f);x.lineTo(bx0-5*s,by+1);x.lineTo(bx0,by+4*s);x.lineTo(bx0+5*s,by+1);x.lineTo(bx0+11*s,by-f);x.quadraticCurveTo(bx0+6*s,by-f-4,bx0,by);x.fill();x.stroke();
  }
 }
 function figure(px,py,dir,air,t){
  const s=air?7:Math.sin(t/110)*9,f=Math.sin(t/150)*3;
  x.save();x.translate(px,py);x.scale(dir*1.4,1.4);x.fillStyle='#1c1925';x.strokeStyle='#a48bc2';x.lineWidth=1;x.lineCap='round';
  x.beginPath();x.moveTo(1,-24);x.quadraticCurveTo(-18,-31+f,-32,-17-f);x.lineTo(-22,-14);x.lineTo(-25,-8+f);x.quadraticCurveTo(-10,-13,0,-14);x.closePath();x.fill();x.stroke();
  for(const [c,width] of [['#a48bc2',5],['#1c1925',3.4]]){
   x.strokeStyle=c;x.lineWidth=width;x.beginPath();
   for(const v of [s,-s]){x.moveTo(0,-11);x.lineTo(v*.6,-6);x.lineTo(v,air?-3:0)}
   x.moveTo(0,-11);x.lineTo(2,-23);x.lineTo(9,-17);x.stroke();
  }
  x.lineWidth=1;x.strokeStyle='#a48bc2';x.beginPath();x.moveTo(-3,-24);x.quadraticCurveTo(-4,-33,-1,-39);x.quadraticCurveTo(8,-32,7,-25);x.closePath();x.fill();x.stroke();
  x.fillStyle='#e8e0f2';x.fillRect(2,-30,4,1.4);x.restore();
 }
 function guard(t){
  if(!run){
   if(t<next)return;
   const ok=roofs.slice(0,-1).map((r,i)=>[r,roofs[i+1]]).filter(([a,b])=>a.l>0&&b.r<w&&Math.abs(a.y-b.y)<90);
   if(!ok.length){next=t+3000;return}
   let [a,b]=ok[Math.floor(R(0,ok.length))];const dir=Math.random()<.5?1:-1;if(dir<0)[a,b]=[b,a];
   run={t,dir,p:[[(dir>0?a.l:a.r)+dir*8,a.y],[(dir>0?a.r:a.l)-dir*8,a.y],[(dir>0?b.l:b.r)+dir*8,b.y],[(b.l+b.r)/2,b.y]]};
  }
  const e=(t-run.t)/1000,[p0,p1,p2,p3]=run.p,d=run.dir,mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
  if(!run.a){run.a=1;window.VOCSound?.guard('appear')}if(e>=2.8&&!run.b){run.b=1;window.VOCSound?.guard('jump')}if(e>=4.8&&!run.c){run.c=1;window.VOCSound?.guard('vanish')}
  if(e<1)flock(...p0,1-ease(e),t);
  else if(e<2.8)figure(...mix(p0,p1,(e-1)/1.8),d,false,t);
  else if(e<3.9){const k=(e-2.8)/1.1,[px,py]=mix(p1,p2,k);figure(px,py-Math.sin(k*Math.PI)*50,d,true,t)}
  else if(e<4.8)figure(...mix(p2,p3,ease((e-3.9)/.9)),d,false,t);
  else if(e<6.4)flock(...p3,ease((e-4.8)/1.6),t);
  else{run=null;next=t+R(12000,15000)}
 }
 function loop(t){if(document.body.matches('.lobby,.prep'))draw(t);requestAnimationFrame(loop)}
 // на телефоне адресная строка меняет только высоту: мелкие изменения пропускаем
 addEventListener('resize',()=>{if(innerWidth!==w||Math.abs(innerHeight-h)>120){build();if(still)draw(0)}});
 build();
 if(still)draw(0);else requestAnimationFrame(loop);
})();
