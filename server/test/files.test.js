import test from 'node:test';import assert from 'node:assert/strict';import {sniff} from '../files.js'
const pad=(a)=>Buffer.concat([Buffer.from(a),Buffer.alloc(16)])
test('detects png/jpeg/webp/pdf',()=>{assert.equal(sniff(pad([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a])).mime,'image/png');assert.equal(sniff(pad([0xff,0xd8,0xff,0xe0])).mime,'image/jpeg')
 assert.equal(sniff(Buffer.concat([Buffer.from('RIFF'),Buffer.alloc(4),Buffer.from('WEBPVP8 ')])).mime,'image/webp');assert.equal(sniff(pad(Buffer.from('%PDF-1.7'))).kind,'pdf')})
test('rejects svg, html, short and non-buffers',()=>{assert.equal(sniff(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>1</script></svg>')),null);assert.equal(sniff(Buffer.from('<html><script>alert(1)</script></html>')),null);assert.equal(sniff(Buffer.from('abc')),null);assert.equal(sniff('x'),null)})
