// Entirely fictional. An explicit shared thread ID joins related messages.
function examples(){
 const rows=[
 ['pilot','Gmail','You','Who covers the intake automation?','The pilot is ready. I built the intake automation to pull order numbers out of email. Exceptions go to the buyer.',84],
 ['pilot','Slack','Nina Brooks','Support after launch','You built the intake automation for the pilot. Can you take over monitoring failed runs and be on call after launch?',4],
 ['train','Teams','Miles Chen','New hire onboarding','You built the receiving assistant. Can you train every new hire on it from now on?',37],
 ['feed','Outlook','Jon Bell','Supplier feed checks','You built the PO matching workflow. Can you own data quality for the supplier feed every week?',59],
 ['receipt','Slack','Avery Cole','PO 7821 · Receiving discrepancy','Received 96 parts on PO 7821. I counted twice and attached the signed receipt to the order.',42],
 ['receipt','Outlook','Jon Bell','PO 7821 · Invoice received','Invoice lists 100 parts for PO 7821. The supplier is asking for payment today.',18],
 ['receipt','Teams','Avery Cole','PO 7821 · Buyer review','Can you review the discrepancy before noon? I’m waiting for your decision before releasing the invoice.',1],
 ['481','Gmail','Elena Park','Approve the new delivery window','The carrier moved pickup for order 481 to 3 PM. Can we accept the change and still make today’s shipment?',66],
 ['481','Slack','Miles Chen','Dock 2 is open','I checked with receiving. Dock 2 is available from 2:30 to 4 PM. The pallets are staged.',34],
 ['481','WhatsApp','Elena Park','Carrier confirmation','Can you approve the 3 PM pickup for order 481 by noon today? Otherwise the carrier will release our slot.',3],
 ['proof','Outlook','Priya Shah','Label proof for the new cartons','Could you review the updated label proof? I moved the batch code above the barcode and left room for the inspection stamp.',17],
 ['proof','Teams','Marta Lane','Updated label dimensions','The sample fits the small carton now. Can you sign off before tomorrow’s print run?',12],
 ['roster','Slack','Miles Chen','Coverage for second shift','We have two open stations on Friday. Can you check whether anyone from assembly is available?',28],
 ['route','Gmail','Nina Brooks','North route pricing','The revised quote covers all three weekly collections. Do you want to keep the Tuesday pickup?',53],
 ['pack','Teams','Marta Lane','Packaging trial results','The last six samples passed the drop test. I added the results to the trial log.',91],
 ['tools','WhatsApp','Rafi Ellis','Tooling pickup','I left the spare kit at the front desk. It’s marked for Line 4.',144],
 ['weekly','Outlook','Priya Shah','Weekly capacity update','We are running at 82% capacity this week. The revised forecast is ready for planning.',160],
 ['floor','Slack','Nina Brooks','Floor walk notes','The new signs are in place. Thanks for helping with the walkthrough.',239],
 ['quote','Gmail','You','Quote for replacement bearings','Can you confirm the price for 40 bearings by Friday?',1600],
 ['archive','Teams','Miles Chen','Training roster','All attendance records are up to date. Thanks!',1700]
 ]
 return rows.map(([thread,source,sender,subject,body,n],i)=>({thread,source,sender,subject,body,time:new Date(Date.now()-n*60000).toISOString(),id:'sample'+i,outgoing:sender==='You'}))
}
