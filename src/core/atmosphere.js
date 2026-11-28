import * as T from 'three';

const air=new T.Color('#80a295');
const shade=new T.Color('#425347');
const water=new T.Color('#54857c');

export function atmosphere(scene) {
  scene.fog=new T.FogExp2(air,.0094);
  return (camera,world,sample)=>{
    const submerged=sample.underwater, inside=sample.underground;
    const fog=scene.fog;
    fog.color.copy(inside?shade:submerged?water:air);
    fog.density=inside?.017:submerged?.115:.0094;
    for(const volume of world.ambientVolumes){
      const {center,size,density,color}=volume;
      const p=camera.position;
      const r=Math.hypot((p.x-center[0])*2/size[0],(p.y-center[1])*2/size[1],(p.z-center[2])*2/size[2]);
      const mix=Math.max(0,1-r);
      fog.density+=density*mix*.5;
      if(mix) fog.color.lerp(new T.Color(color),mix*.34);
    }
  };
}
