import { createHash, createPublicKey, verify } from 'node:crypto'
import { createReadStream, readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { strict as assert } from 'node:assert'

// Keep this key pinned independently of the downloaded release.
const pinned = 'dW50cnVzdGVkIGNvbW1lbnQ6IG1pbmlzaWduIHB1YmxpYyBrZXk6IDEzRDM5Qzg5NzRGQUM0RDMKUldUVHhQcDBpWnpURTFwelNyZ0xtNUJRMDdQdmJIK1AvdUp3WkptTDZ6eUJ5ZlRDaHNRS1l5RFYK'
const unpack = b64 => Buffer.from(b64.trim(),'base64').toString('utf8').trim().split(/\r?\n/)
const pub = Buffer.from(unpack(pinned)[1], 'base64')
const key = createPublicKey({ type:'spki', format:'der', key: Buffer.concat([
  Buffer.from('302a300506032b6570032100','hex'), pub.subarray(10)
]) })
function authenticate(path, digest) {
  const [,raw,comment,global] = unpack(readFileSync(path+'.sig','utf8'))
  const sig = Buffer.from(raw,'base64')
  assert.equal(sig.length,74)
  assert.equal(sig.subarray(0,2).toString(),'ED')
  assert(pub.subarray(2,10).equals(sig.subarray(2,10)), 'Unknown signer')
  assert(verify(null,digest,key,sig.subarray(10)), 'Invalid Miston signature')
  assert(comment.startsWith('trusted comment: '))
  const tagged = Buffer.concat([sig.subarray(10), Buffer.from(comment.slice('trusted comment: '.length))])
  assert(verify(null,tagged,key,Buffer.from(global,'base64')), 'Invalid signature metadata')
}
const [installer,version,record='windows.record'] = process.argv.slice(2)
assert(installer && /^\d+\.\d+\.\d+$/.test(version),'Usage: node verify.mjs installer.exe 2.9.0 windows.record')
const sha = createHash('sha256'), b2 = createHash('blake2b512')
for await (const chunk of createReadStream(installer)) { sha.update(chunk); b2.update(chunk) }
const hash = sha.digest('hex')
authenticate(installer,b2.digest())
const data = readFileSync(record)
authenticate(record,createHash('blake2b512').update(data).digest())
assert.equal(data.toString(), 'Miston-Windows-x64:'+version+':'+hash, 'Wrong version or checksum')
console.log('Verified Miston update',basename(installer),version,hash)
