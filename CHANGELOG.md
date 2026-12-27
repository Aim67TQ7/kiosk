# LogVeil releases

## v0.1.0

The first version turns a log excerpt into text you can review before filing a bug report. Repeated identifiers stay linked across requests and retries.

- **Browser** — Download `LogVeil.html`, open it offline, and click **Try example**. Add project names under **Also mask**.
- **Terminal** — Download the source archive and run `node cli.js < debug.log` with Node.js 22 or later. Use `--check` to get a match count without printing the log.

This release uses pattern matching. It can miss secrets and mask harmless text. Read the entire result before sharing. Please use invented data when reporting a missed match.
