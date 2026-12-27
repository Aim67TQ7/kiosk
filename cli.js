#!/usr/bin/env node
const redact = require('./redact')
const fs = require('node:fs')
const args = process.argv.slice(2)
if (args.some(a=>!['--check','--help'].includes(a)) || args.includes('--help') || process.stdin.isTTY) {
  console.error('Usage: node cli.js [--check] < input.log\n--check prints counts only and exits 1 for matches. Review output before sharing.')
  process.exitCode = args.includes('--help') ? 0 : 2
} else {
  const result = redact(fs.readFileSync(0, 'utf8'))
  if (args.includes('--check')) {
    console.error(result.unique + ' distinct matches')
    process.exitCode = result.unique ? 1 : 0
  } else process.stdout.write(result.output)
}
