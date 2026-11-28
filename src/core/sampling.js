function radicalInverse(index,base) {
  let digits=0, place=1;
  for(let n=index;n>0;n=Math.floor(n/base)){
    place/=base;
    digits+=(n%base)*place;
  }
  return digits;
}

// Fixed reconstruction taps follow the technical approach of Golden Temple.
// See CREDITS and LICENSE for the reference and attribution.
export function samplePattern(count) {
  if(!Number.isInteger(count)||count<1||count>32) throw new RangeError('Samples must be between 1 and 32');
  if(count===1) return [{x:0,y:0,shutter:0,sunX:0,sunY:0,weight:1}];
  // Reverse the bits of each index for a shutter permutation at any sample count.
  const bits=Math.ceil(Math.log2(count));
  const ranks=Array.from({length:2**bits},(_,i)=>Math.round(radicalInverse(i,2)*2**bits)).filter(i=>i<count);
  const samples=Array.from({length:count},(_,i)=>{
    const x=2*radicalInverse(i+1,2)-1, y=2*radicalInverse(i+1,3)-1;
    const r=.0073*Math.sqrt((i+.5)/count), angle=i*2.3999632297+.2;
    return {x,y,shutter:(ranks[i]+.5)/count-.5,
      sunX:Math.cos(angle)*r,sunY:Math.sin(angle)*r,weight:Math.exp(-1.85*(x*x+y*y))};
  });
  const sum=samples.reduce((total,sample)=>total+sample.weight,0);
  return samples.map(sample=>({...sample,weight:sample.weight/sum}));
}
