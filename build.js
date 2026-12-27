const fs = require('node:fs')
fs.writeFileSync('index.html',fs.readFileSync('page.template','utf8')
  .replace('/*ENGINE*/',()=>fs.readFileSync('redact.js','utf8')))
