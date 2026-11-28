// Symmetric paired shutter, reconstruction and solar-disc quadrature.
// Fixed sample positions across frames prevent frame-dependent stochastic crawl.
export function shutterSamples(n,radius=1,sigma=.5){
 if(!Number.isInteger(n)||n<1||n>64||!Number.isFinite(radius)||radius<0||!Number.isFinite(sigma)||sigma<=0)throw new RangeError('Invalid shutter sampling');
 if(n===1)return [{time:0,aa:null,sun:null,weight:1}];
 const samples=[],pairs=Math.floor(n/2),golden=2.399963229728653;
 for(let i=0;i<pairs;i++){
  const r=Math.sqrt((i+.5)/pairs),theta=(i+.5)*golden;
  const x=r*Math.cos(theta),y=r*Math.sin(theta);
  const t=(i+.5+(n%2)*.5)/n;
  const w=Math.exp(-radius*radius*r*r/(2*sigma*sigma));
  // Independent rotation for solar-disc points, also exactly antipodal.
  const u=r*Math.cos(theta+1.137),v=r*Math.sin(theta+1.137);
  for(const sign of [-1,1])samples.push({time:sign*t,aa:[sign*x*radius,sign*y*radius],sun:[sign*u,sign*v],weight:w});
 }
 if(n%2)samples.push({time:0,aa:[0,0],sun:[0,0],weight:1});
 const sum=samples.reduce((a,s)=>a+s.weight,0);for(const s of samples)s.weight/=sum;
 return samples;
}
export function shotSampleTime(t,offset,duration){return Math.max(0,Math.min(duration-1e-4,t+offset));}
export function filmFade(frame,fps,duration){
 const t=frame/fps,last=(Math.round(duration*fps)-1)/fps;
 return Math.max(0,Math.min(1,Math.pow(Math.max(0,t/.9),1.6),(last-t)/1.4));
}
