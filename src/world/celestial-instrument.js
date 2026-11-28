// Original annular, stepped metalwork: machined-looking but worn ceremonial
// bronze bands with an inset jade dial, studs, concentric engraved scale and plaques.
export function instrumentDetail(ctx){
 const {THREE,M,geom}=ctx,b=new geom.Builder(),o=new THREE.Group(),r=ctx.rng('celestial instrument v4');
 const at=(rad,a,z)=>[Math.cos(a)*rad,Math.sin(a)*rad,z];
 function ring(radius,width,front,mat){
  const r0=radius-width*.5,r1=radius+width*.5;
  const pr=[[r0,front-.08],[r0-.012,front-.037],[r0+.015,front],[r0+.035,front+.013],[r1-.036,front+.013],[r1-.012,front],[r1+.006,front-.025],[r1,front-.08],[r0,front-.08]];
  const g=geom.lathe(pr,144);g.rotateX(Math.PI/2);b.add(g,mat);
 }
 ring(1.55,.22,.112,M.relic);ring(1.26,.13,.074,M.copper);ring(.92,.16,.065,M.relic);ring(.59,.075,.082,M.relic);
 for(const rad of [1.465,1.63,1.213,1.306,.852,.986]){
   b.add(new THREE.TorusGeometry(rad,.012,8,144),M.copper,geom.mat4([0,0,.14]));
 }
 // Fine calibrated radial marks, rather than just the original coarse gear teeth.
 for(let i=0;i<144;i++){
  const a=i*Math.PI/72,major=i%6===0,rad=1.54;
  b.box(major?M.basalt:M.copper,major?.012:.007,major?.082:.045,.015,at(rad,a,.145),[0,0,a-Math.PI/2],.002);
  if(major){
   const g=new THREE.SphereGeometry(.018,10,8);b.add(g,M.paint,geom.mat4(at(1.60,a,.151),[0,0,0],[1,1,.60]));
  }
 }
 for(let i=0;i<36;i++){
  const a=i*Math.PI/18;
  b.box(M.relic,.026,.055,.023,at(1.26,a,.095),[0,0,a-Math.PI/2],.004);
  if(i%3===0)b.add(new THREE.SphereGeometry(.032,14,10),M.paint,geom.mat4(at(.91,a,.116),[0,0,0],[1,1,.53]));
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  b.box(M.basalt,.07,.14,.044,at(.77,a,.10),[0,0,a-Math.PI/2],.008);
  b.box(M.relic,.032,.095,.022,at(.77,a,.131),[0,0,a-Math.PI/2],.005);
  b.add(new THREE.SphereGeometry(.042,12,8),M.copper,geom.mat4(at(1.38,a,.12),[0,0,0],[1,1,.55]));
 }
 // A ring of small jade cabochons frames the central polished stone.
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,p=at(.51,a,.16);
  b.add(new THREE.SphereGeometry(.041,14,10),M.copper,geom.mat4(p,[0,0,0],[1,1,.55]));
  b.add(new THREE.SphereGeometry(.028,14,10),M.iris,geom.mat4([p[0],p[1],p[2]+.018],[0,0,0],[1,1,.5]));
 }
 o.add(b.build({name:'Fine astronomical scales and stone inlays'}));
 return o;
}
