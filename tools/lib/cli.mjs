import {parseArgs} from 'node:util';
import {mkdir,stat} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';

export function options(args,spec) {
  return parseArgs({args,strict:true,options:spec}).values;
}
export const value={type:'string'}, flag={type:'boolean'};
export function integer(text,name,lo,hi,fallback) {
  if(text===undefined&&fallback!==undefined) return fallback;
  const n=Number(text);
  if(text===''||!Number.isInteger(n)||n<lo||n>hi) throw new Error(name+' must be an integer in ['+lo+', '+hi+']');
  return n;
}
export function number(text,name,lo,hi,fallback) {
  if(text===undefined&&fallback!==undefined) return fallback;
  const n=Number(text);
  if(text===''||!Number.isFinite(n)||n<lo||n>hi) throw new Error(name+' must be in ['+lo+', '+hi+']');
  return n;
}
export async function output(path) {
  const target=resolve(path);
  await mkdir(dirname(target),{recursive:true});
  return target;
}
export async function isFile(path) {
  try { return (await stat(path)).isFile(); }
  catch { return false; }
}
export const nameOfFrame=frame=>'frame_'+String(frame).padStart(5,'0')+'.png';
export function execute(fn) {
  return fn(process.argv.slice(2)).catch(error=>{
    console.error(error.stack||String(error));
    process.exitCode=1;
  });
}
