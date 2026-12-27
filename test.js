const test = require('node:test')
const assert = require('node:assert/strict')
const redact = require('./redact')
const {spawnSync} = require('node:child_process')
for (const [input, expected] of [
  ['ok 403\n','ok 403\n'],
  ['a@example.net b@example.net a@example.net','<EMAIL_1> <EMAIL_2> <EMAIL_1>'],
  ['192.0.2.3 256.0.0.1','<IP_1> 256.0.0.1'],
  ['{"password":"two words"}','{"password":<SECRET_1>}'],
  ['API_KEY=abcd&token=xyz','API_KEY=<SECRET_1>&token=<SECRET_2>'],
  ['Authorization: Bearer abc\r\nOK','Authorization: <HEADER_1>\r\nOK'],
  ['Cookie: a=1; b=2','Cookie: <HEADER_1>'],
  ['postgres://name:pass@host/db','postgres://<LOGIN_1>@host/db'],
  ['ghp_example12345','<TOKEN_1>'],
  ['-----BEGIN PRIVATE KEY-----\nexample','<KEY_1>'],
  ['/home/lee/a C:\\Users\\lee\\b','/home/<USER_1>/a C:\\Users\\<USER_1>\\b']
]) test(expected,()=>assert.equal(redact(input).output,expected))
test('literal punctuation',()=>assert.equal(redact('a.b axb',['a.b']).output,'<CUSTOM_1> axb'))
test('check mode never prints input',()=>{
  for(const [input,status] of [['token=example',1],['hello',0]]){
    const r=spawnSync(process.execPath,['cli.js','--check'],{input,encoding:'utf8'})
    assert.equal(r.status,status)
    assert.equal(r.stdout,'')
    assert.ok(!r.stderr.includes(input))
  }
})
test('version outside IPv4 range remains readable',()=>{
  assert.equal(redact('release 300.22.10.4').output,'release 300.22.10.4')
})
test('key block stops at footer',()=>{
  const key='-----BEGIN RSA PRIVATE KEY-----\nfake\n-----END RSA PRIVATE KEY-----'
  assert.equal(redact(key+'\nnext').output,'<KEY_1>\nnext')
})
test('long unmatched word remains intact',()=>{
  const line='A'.repeat(100000)
  assert.equal(redact(line).output,line)
})
