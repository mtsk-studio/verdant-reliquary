import * as THREE from 'three';
import {compileShot} from './core/cinematic-track.js';
export const SHOT_DUR=7;
const K=(t,pos,look,focal=35,fstop=5.6,focus)=>({t,pos,look,focal,fstop,focus});
const make=(name,keys,center,radius,post={})=>({name,keys,shadow:{center,radius},post:{dof:true,grain:.0025,sharpen:.075,vol:1.75,volDensity:.0006,volHeight:29,volMaxDist:220,exposure:.83,contrast:1.20,saturation:1.015,highlightWarmth:.34,clarity:.12,tonemap:2,punch:.29,gamma:[1.04,1.055,1.04],lift:[.002,.004,.003],...post},near:.06});
export const SHOTS=[
 make('The Forgotten Sanctuary',[
 K(0,[0,34,127],[0,19,-4],32,8),K(2.5,[0,33,123],[0,19,-4],32,8),K(5.1,[0,31,117],[0,19,-5],32,8),K(7,[0,30,114],[0,19,-6],32,8)],[0,14,0],105,{exposure:1.04,contrast:1.13,vol:1.20,fog:.83,gamma:[1.10,1.12,1.08]}),
 make('Roots of the Ancients',[
 K(0,[-34.8,1.85,48.6],[-36.77,1.15,46.7],48,5.6),K(2.2,[-34.0,1.98,49.1],[-36.9,1.55,46.1],48,5.6),K(4.8,[-33.4,2.9,50.8],[-37.4,3.0,45.6],48,5.6),K(7,[-32.2,3.9,53],[-38.0,4.7,44.5],48,5.6) ],[-39,9,43],55,{exposure:1.03,contrast:1.11,gamma:[1.11,1.12,1.09]}),
 make('The Cascading Court',[
 K(0,[-43,27,24],[-43,5,-7],30,8),K(2.4,[-45,24,23],[-43,6,-6],30,8),K(4.8,[-47,20,22],[-43,3.0,1.5],30,8),K(7,[-49,16,22],[-43,1.9,5.5],30,8) ],[-43,8,5],55,{exposure:1.02,contrast:1.11,vol:1.15,gamma:[1.10,1.11,1.08]}),
 make('The Silent Guardians',[
 K(0,[-17.3,6.55,60.2],[-18.3,6.35,52.8],55,4.5,7.6),K(2.3,[-16.5,6.55,60.6],[-18.5,6.35,52.8],55,4.5,8.2),K(4.7,[-15.1,6.65,61.3],[-19,6.25,52.8],55,4.5),K(7,[-13.8,6.75,62.1],[-19,6.15,52.6],55,4.5)],[-19,5,40],38),
 make('The Emerald Passage',[
 K(0,[21,3,64],[21,4.4,48],35,6.3),K(2.4,[21,3.2,58],[21,4.7,39],35,6.3),K(4.9,[21,3.5,49],[16.5,5.1,24],35,6.3),K(7,[20.8,4.0,42],[8,9,9],35,6.3) ],[18,4,43],45),
 make('The Monument',[
 K(0,[32,13,55],[0,21,-25],26,8),K(2.0,[36,15,56],[0,21,-25],26,8),K(4.8,[44,17,57],[-2,21,-25],26,8),K(7,[49,18,58],[-3,21,-25],26,8)],[0,14,-20],75),
 make('The Inner Reliquary',[
 K(0,[.6,3.1,-17.5],[0,2.7,-26.4],42,5.6),K(2.4,[.9,3.05,-19.4],[0,2.7,-26.4],42,5.6),K(4.8,[1.2,3.1,-21.5],[.5,3.1,-26.4],42,5.6),K(7,[1.10,3.18,-23.6],[1.22,3.75,-26.4],42,5.6)],[0,3,-26],22,{exposure:.85,fog:.25,vol:0}),
 make('The Drowned Archive',[
 K(0,[48,3.6,29],[43,2,10],40,7.1),K(2.7,[46,2.9,26],[43,.6,12],40,7.1),K(5.2,[43.5,1.7,22.8],[41,.1,14.2],40,6.3),K(7,[41.3,1.05,19.4],[40,-.05,15.18],40,5.6)],[43,2,12],42,{exposure:.98,contrast:1.12}),
 make('Beneath the Canopy',[
 K(0,[38.3,24.8,61.3],[37,24.3,59.8],58,5.6),K(2.4,[38.46,24.88,61.42],[37,24.3,59.8],58,5.6),K(4.9,[38.68,25.0,61.58],[36.92,24.28,59.74],58,5.6),K(7,[38.84,25.08,61.69],[36.88,24.27,59.70],58,5.6)],[37,24,60],42,{vol:.8,exposure:1.42,contrast:1.06,gamma:[1.20,1.21,1.17],lift:[.013,.014,.012]}),
 make('The Lost World',[
 K(0,[42,44,91],[-2,18,-15],28,8),K(2.2,[37,50,98],[-1,18,-13],28,9),K(4.4,[30,58,107],[0,18,-11],28,11),K(5.6,[26,62,112],[0,18,-9],28,11),K(7,[26,62,112],[0,18,-9],28,11)],[0,14,0],140,{exposure:1.00,fog:.78,vol:1.35,volMaxDist:240,contrast:1.13,gamma:[1.13,1.14,1.10]})
];
export const FILM_DURATION=SHOT_DUR*SHOTS.length;
const carry=[{end:.50},{start:.30,end:.35},{start:.35,end:.45},{start:.30,end:.30},{start:.30,end:.45},{start:.35},{},{start:.30,end:.25},{},{}];
SHOTS.forEach((s,i)=>s.carry=carry[i]);
const tracks=SHOTS.map((s,i)=>compileShot(THREE,s.keys,{angular:i===8||i===9,carry:s.carry}));
export function evalShot(i,t){
 const S=SHOTS[i];if(!S)throw new RangeError('Shot '+i);
 return {index:i,...tracks[i](Math.max(0,Math.min(SHOT_DUR,t))),near:S.near,shadow:S.shadow,post:S.post};
}
