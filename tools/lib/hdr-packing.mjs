// Expand three packed 10-bit PQ Rec.2020 RGB codes to full-range RGB48LE.
// Do not apply a second transfer function or reinterpret SDR as HDR.
export function unpackPQ10(src){
 if(src.length%4)throw Error('Invalid packed HDR frame');
 const out=Buffer.allocUnsafe(src.length/4*6);
 for(let i=0,j=0;i<src.length;i+=4,j+=6){
  const a=src[i],b=src[i+1],c=src[i+2],d=src[i+3];
  const r=a+256*(b&3),g=(b>>2)+64*(c&15),bl=(c>>4)+16*(d&63);
  out.writeUInt16LE((r<<6)|(r>>4),j);
  out.writeUInt16LE((g<<6)|(g>>4),j+2);
  out.writeUInt16LE((bl<<6)|(bl>>4),j+4);
 }
 return out;
}
export function hdrEncoderArgs(o,tmp){
 return ['-hide_banner','-loglevel','warning','-y','-f','rawvideo','-pix_fmt','rgb48le','-s',o.w+'x'+o.h,'-r',String(o.fps),'-color_range','pc','-color_primaries','bt2020','-color_trc','smpte2084','-colorspace','rgb','-i','-','-vf','vflip,zscale=matrixin=gbr:matrix=2020_ncl:rangein=full:range=limited,format=yuv420p10le','-an','-c:v','libx265','-preset',o.preset,'-crf',String(o.crf),'-profile:v','main10','-color_range','tv','-color_primaries','bt2020','-color_trc','smpte2084','-colorspace','bt2020nc','-x265-params','hdr10=1:repeat-headers=1:colorprim=bt2020:transfer=smpte2084:colormatrix=bt2020nc:range=limited:pools=4:frame-threads=2','-tag:v','hvc1','-movflags','+faststart',tmp];
}
