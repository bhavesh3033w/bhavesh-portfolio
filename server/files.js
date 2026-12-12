export const IMG_TYPES=['image/png','image/jpeg','image/webp']
// Identify files by magic bytes, never by client-declared type. SVG/HTML are deliberately rejected (XSS).
export function sniff(b){if(!Buffer.isBuffer(b)||b.length<12)return null
 if(b.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a])))return{kind:'image',mime:'image/png'}
 if(b[0]===0xff&&b[1]===0xd8&&b[2]===0xff)return{kind:'image',mime:'image/jpeg'}
 if(b.subarray(0,4).toString('latin1')==='RIFF'&&b.subarray(8,12).toString('latin1')==='WEBP')return{kind:'image',mime:'image/webp'}
 if(b.subarray(0,5).toString('latin1')==='%PDF-')return{kind:'pdf',mime:'application/pdf'}
 return null}
