// The development panel is only installed in interactive mode; renders remain clean.
export function createPreviewUI({shots,names,quality,width,height,onShot,onTime,onPlay,onOrbit,stats,cam}){
 const root=document.createElement('aside');root.id='dev-panel';
 const el=(tag,txt,parent=root)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;parent.append(n);return n;};
 el('h1','THE VERDANT RELIQUARY');
 el('small','Procedural rainforest sanctuary · development preview');
 const label=(txt)=>el('label',txt);
 const shot=el('select','',label('Cinematic shot'));const opt=(s,v,t)=>{const o=el('option',t,s);o.value=v;return o;};
 opt(shot,-1,'Free orbit');shots.forEach((s,i)=>opt(shot,i,String(i+1).padStart(2,'0')+' — '+s.name));
 shot.onchange=()=>onShot(Number(shot.value));
 const play=el('button','Play');play.onclick=()=>onPlay();
 const orbit=el('button','Free orbit');orbit.onclick=()=>{shot.value=-1;onOrbit();};
 const time=el('input','',label('Shot time'));time.type='range';time.min=0;time.max=7;time.step=.01;time.value=0;time.oninput=()=>onTime(Number(time.value));
 const profile=el('select','',label('Quality'));opt(profile,'preview','Preview');opt(profile,'final','Final');profile.value=quality;
 const res=el('select','',label('Resolution'));for(const [w,h] of [[640,360],[960,540],[1280,720],[1920,1080],[2560,1440]])opt(res,w+'x'+h,w+' × '+h);
 if(![...res.options].some(o=>o.value===width+'x'+height))opt(res,width+'x'+height,width+' × '+height);
 res.value=width+'x'+height;
 const modulePanel=el('details');el('summary','World module isolation',modulePanel);
 const checks=[];
 for(const name of names){const l=el('label','',modulePanel),input=el('input','',l);input.type='checkbox';input.checked=!new URLSearchParams(location.search).has('modules')||new URLSearchParams(location.search).get('modules').split(',').includes(name);l.append(document.createTextNode(name));checks.push([name,input]);}
 const apply=el('button','Rebuild with settings');apply.onclick=()=>{const q=new URLSearchParams(location.search);q.set('mode','dev');q.set('q',profile.value);const [w,h]=res.value.split('x');q.set('w',w);q.set('h',h);q.set('modules',checks.filter(a=>a[1].checked).map(a=>a[0]).join(','));q.delete('shot');q.delete('t');location.search=q.toString();};
 const report=el('pre','');const camera=el('pre','');
 const copy=el('button','Copy camera coordinates');
 const feedback=el('small','');
 feedback.setAttribute('role','status');
 async function copyCamera(){
   const coordinates=cam();
   try {
     await navigator.clipboard.writeText(coordinates);
     feedback.textContent='Camera coordinates copied.';
   } catch {
     feedback.textContent='Copy manually: '+coordinates;
   }
 }
 copy.onclick=copyCamera;
 const errors=el('pre','');errors.className='errors';
 document.body.append(root);
 return {copyCamera,refresh({shotIndex,t,playing}){shot.value=String(shotIndex);time.value=t;time.disabled=shotIndex<0;play.textContent=playing?'Pause':'Play';const x=stats();report.textContent=JSON.stringify(x,null,2);camera.textContent=cam();errors.textContent=window.__ERROR||'';}};
}
