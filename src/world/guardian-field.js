// Original stone guardian field: independently sculptable volumes, continuous
// blends, actual recessed sockets/nostrils and engraved mouth. Not Buddha geometry.
import {implicitSurface} from '../core/implicit-surface.js';
const smin=(a,b,k)=>Math.min(a,b)-Math.max(0,k-Math.abs(a-b))**2/(4*k);
const smax=(a,b,k)=>-smin(-a,-b,k);
function ell(x,y,z,cx,cy,cz,rx,ry,rz){
 const a=(x-cx)/rx,b=(y-cy)/ry,c=(z-cz)/rz,k0=Math.hypot(a,b,c),k1=Math.hypot(a/rx,b/ry,c/rz);
 return k1>1e-8?k0*(k0-1)/k1:-Math.min(rx,ry,rz);
}
export function guardianField(x,y,z){
 let d=ell(x,y,z,0,.10,-.10,1.00,1.06,.85);
 d=smin(d,ell(x,y,z,0,-.49,.10,.82,.64,.71),.19);
 const a=Math.abs(x);
 // Ears are fused to the skull, with pinna rim, lobe and a recessed concha.
 d=smin(d,ell(a,y,z,1.00,-.03,-.035,.245,.39,.25),.105);
 d=smin(d,ell(a,y,z,1.035,-.30,.015,.185,.19,.185),.075);
 d=smax(d,-ell(a,y,z,1.12,.025,.175,.108,.215,.125),.035);
 d=smin(d,ell(a,y,z,1.015,.012,.16,.06,.16,.078),.04);
 if(z<-.35)return d;
 d=smin(d,ell(a,y,z,.56,-.17,.39,.43,.41,.39),.23);
 d=smin(d,ell(a,y,z,.44,.32,.53,.43,.145,.32),.17);
 d+=.18*Math.exp(-(((a-.44)/.35)**2+((y-.12)/.19)**2))*Math.max(0,Math.min(1,(z-.4)*3));
 // Separate upper/lower lids are continuous with the face; incised almond seam.
 d=smin(d,ell(a,y,z,.44,.175,.64,.28,.115,.215),.085);
 d=smin(d,ell(a,y,z,.44,.055,.615,.265,.075,.195),.075);
 const ey=.105-.068*((a-.44)/.29)**2;
 d+=.076*Math.exp(-(((a-.44)/.265)**6+((y-ey)/.023)**2))*Math.max(0,Math.min(1,(z-.60)*6));
 d+=.037*Math.exp(-(((a-.44)/.31)**4+((y-.305)/.041)**2))*Math.max(0,Math.min(1,(z-.54)*5));
 d=smin(d,ell(x,y,z,0,.12,.71,.17,.42,.28),.17);
 d=smin(d,ell(x,y,z,0,-.17,.85,.22,.19,.30),.13);
 d=smin(d,ell(a,y,z,.18,-.225,.89,.135,.105,.19),.06);
 d=smax(d,-ell(a,y,z,.14,-.272,1.075,.064,.046,.16),.022);
 d=smin(d,ell(x,y,z,0,-.43,.66,.39,.15,.22),.105);
 d=smin(d,ell(x,y,z,0,-.555,.65,.35,.12,.20),.06);
 d+=.060*Math.exp(-((x/.34)**6+((y+.51+.035*(x/.38)**2)/.035)**2))*Math.max(0,Math.min(1,(z-.60)*5));
 d=smin(d,ell(x,y,z,0,-.77,.55,.40,.28,.28),.12);
 return d;
}
let cached;
export function implicitGuardian(THREE){return cached??=implicitSurface(THREE,guardianField,[-1.372,-1.296,-1.129],[1.38,1.35,1.42],.037,{aoDist:.105});}
