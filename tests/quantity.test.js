const test=require('node:test'),assert=require('node:assert/strict')
global.window={}
require('../intelligence.js')
const check=(a,b)=>window.quantityCheck([{body:a,source:'Slack'},{body:b,source:'Outlook'}])
test('match by explicit order and unit only',()=>{
 const a='Received 96 parts on PO 7821.'
 assert.match(check(a,'PO 7821 invoice lists 100 parts').summary,/Difference of 4 parts/)
 for(const b of ['PO 7821 invoice lists 96 parts','PO 2 invoice lists 100 parts','PO 7821 invoice lists 100 units','Invoice for 100 parts','PO 7821 PO 32 invoice lists 100 parts'])assert.equal(check(a,b),null)
})
