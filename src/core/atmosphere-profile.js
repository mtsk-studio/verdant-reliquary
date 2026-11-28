// P6: world-anchored humid air. Volumes describe density, never fake lights.
// xyz coordinates in metres; axes are ellipsoid radii.
export const MIST_VOLUMES=Object.freeze([
 {name:'West court cascade spray',center:[-43,2.2,8],radius:[17,6.5,11],density:.044},
 {name:'West ravine',center:[-115,5,-113],radius:[87,22,116],density:.010},
 {name:'East ravine',center:[112,7,-147],radius:[83,21,100],density:.006},
 {name:'Forest valley',center:[-85,22,-350],radius:[210,61,215],density:.010},
 {name:'Root hollow',center:[-38,1.4,44],radius:[12,3.0,11],density:.007},
 {name:'East gallery humid air',center:[21,3,46],radius:[9,6,20],density:.024},
 {name:'Sunlit clearing beyond the gallery',center:[28,5,40],radius:[13,9,16],density:.015},
 // GPU shadow probe R92: actual transmitted sun streaks occur along the eastern forest edge.
 {name:'East forest edge humid gap',center:[47,5.5,68],radius:[18,8,12],density:.055},
 {name:'Canopy transition humid air',center:[12,15,28],radius:[26,10,21],density:.010}
].map(v=>Object.freeze({...v,center:Object.freeze(v.center),radius:Object.freeze(v.radius)})));
const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)};
export function mistEnvelope(p,v){
 const d=Math.hypot(...p.map((x,i)=>(x-v.center[i])/v.radius[i]));
 return 1-smooth(d);
}
export function mistDensityAt(p){return MIST_VOLUMES.reduce((sum,v)=>sum+v.density*mistEnvelope(p,v),0);}
export function henyeyGreenstein(mu,g=.65){
 return (1-g*g)/(4*Math.PI*Math.pow(1+g*g-2*g*Math.max(-1,Math.min(1,mu)),1.5));
}
// Analytic integration of a layer whose height is clamped at the ground.
export function heightColumn(y0,y1,H=24){
 if(y0>y1)[y0,y1]=[y1,y0];
 const span=y1-y0;
 if(span<1e-5)return Math.exp(-Math.max(y0,0)/H);
 if(y1<=0)return 1;
 if(y0<0)return (-y0+H*(1-Math.exp(-y1/H)))/span;
 return H*(Math.exp(-y0/H)-Math.exp(-y1/H))/span;
}
const f=n=>n.toFixed(6),v3=a=>'vec3('+a.map(f).join(',')+')';
export const MIST_GLSL=`
 float localMist(vec3 p){
  float d=0.;
  ${MIST_VOLUMES.map(v=>`d+=${f(v.density)}*(1.-smoothstep(0.,1.,length((p-${v3(v.center)})/${v3(v.radius)})));`).join('\n  ')}
  return d;
 }
`;
