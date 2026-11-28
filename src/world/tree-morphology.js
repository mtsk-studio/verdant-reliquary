// Deterministic mid-distance tree morphology. Each branch originates from a
// structural node; crowns are attached to branch termini rather than floating.
export function midTreeSkeleton(r,{x,y,z,h,radius,species=0}){
 const nodes=[[x,y,z]],segments=[],crowns=[];
 const add=(from,p,r0,r1)=>{const to=nodes.length;nodes.push(p);segments.push({from,to,r0,r1});return to;};
 const lean=r.float(-.085,.085)*h,leanZ=r.float(-.085,.085)*h;
 let prev=0;
 for(let i=1;i<=4;i++){
  const t=[0,.32,.57,.79,1][i],a=[1,.79,.52,.27][i-1]*radius;
  prev=add(prev,[x+lean*t*t,y+h*t,z+leanZ*t*t],a,radius*[.79,.52,.27,.08][i-1]);
 }
 const spec=[{spread:.29,rise:.17,wide:.22,tall:.115},{spread:.19,rise:.27,wide:.16,tall:.17},{spread:.33,rise:.12,wide:.25,tall:.105}][species];
 const phase=r.float(0,6.28);
 for(let i=0;i<7;i++){
  const root=i<3?2:3,p=nodes[root],a=phase+i*2.399963,len=h*spec.spread*r.float(.72,1.24),rad=radius*r.float(.18,.35);
  const mid=add(root,[p[0]+Math.cos(a)*len*.55,p[1]+h*spec.rise*.58,p[2]+Math.sin(a)*len*.55],rad,rad*.59);
  const end=add(mid,[p[0]+Math.cos(a)*len,p[1]+h*spec.rise*r.float(.88,1.5),p[2]+Math.sin(a)*len],rad*.59,rad*.13);
  const s=r.float(.84,1.13);
  crowns.push({node:end,scale:[h*spec.wide*s,h*spec.tall*s,h*spec.wide*s*r.float(.8,1.1)],yaw:a});
 }
 crowns.push({node:4,scale:[h*spec.wide*.85,h*spec.tall*1.24,h*spec.wide*.85],yaw:phase});
 return {nodes,segments,crowns};
}
