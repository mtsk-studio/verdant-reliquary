import {astronomicalTower} from './astronomical-tower.js';
import {eastObservatory} from './east-observatory.js';
export function satelliteTemples(ctx){
 const o=new ctx.THREE.Group();o.name='Related astronomical observatories';
 for(const site of ctx.L.observatories)o.add(site.id==='west'?astronomicalTower(ctx,site):eastObservatory(ctx,site));
 return o;
}