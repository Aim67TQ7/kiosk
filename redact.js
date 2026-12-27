// Rules run in priority order. Protect matched spans from later passes.
function redact(input, literals = []) {
  const aliases = new Map(), counts = new Map()
  let parts = [{text: input}]
  function mark(value, type) {
    if (!aliases.has(value)) {
      const n = (counts.get(type) || 0) + 1
      counts.set(type, n)
      aliases.set(value, {type, text: '<' + type + '_' + n + '>'})
    }
    return aliases.get(value)
  }
  function scan(pattern, type) {
    const next = []
    for (const part of parts) {
      if (part.type) { next.push(part); continue }
      let pos = 0
      for (const match of part.text.matchAll(pattern)) {
        const value = match[1] ?? match[0]
        const start = match.index + match[0].lastIndexOf(value)
        if (start > pos) next.push({text: part.text.slice(pos, start)})
        next.push(mark(value, type))
        pos = start + value.length
      }
      if (pos < part.text.length) next.push({text: part.text.slice(pos)})
    }
    parts = next
  }
  scan(/-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----[\s\S]*?(?:-----END (?:[A-Z0-9 ]+ )?PRIVATE KEY-----|$)/g, 'KEY')
  scan(/\b(?:set-cookie|cookie|(?:proxy-)?authorization)[ \t]*:[ \t]*([^\r\n]+)/gi, 'HEADER')
  scan(/\b[a-z][\w+.-]*:\/\/([^\s/?#@]+)@/gi, 'LOGIN')
  const field = String.raw`\b(?:[\w.-]*[_-])?(?:password|passwd|pwd|secret|token|api[_-]?key|authorization|accessToken|refreshToken|clientSecret|signature|sessionid)["']?[ \t]*[:=][ \t]*`
  scan(new RegExp(field + /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\s&,;\]}]+)/.source,'gi'), 'SECRET')
  scan(/\b(?:Bearer|Basic)[ \t]+([^\s,;"']+)/gi, 'SECRET')
  scan(/\b(?:gh[pousr]_|github_pat_|sk-(?:live-)?|sk_live_|AKIA|AIza)[\w-]{8,}|\beyJ[\w-]+\.[\w-]+\.[\w-]+/g, 'TOKEN')
  scan(/(?<![\w.+%-])[\w.+%-]+@[\w.-]+\.[a-z]{2,}\b/gi,'EMAIL')
  scan(/(?:\/(?:Users|home)\/|[a-z]:\\Users\\)([^/\\\s]+)/gi,'USER')
  scan(/\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g,'IP')
  for (const word of [...new Set(literals)].filter(Boolean).sort((a,b)=>b.length-a.length)) {
    scan(new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'),'CUSTOM')
  }
  return {parts, output: parts.map(p=>p.text).join(''), unique: aliases.size}
}
if (typeof module !== 'undefined') module.exports = redact
