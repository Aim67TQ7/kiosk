# LogVeil

Redact logs before you paste them into a GitHub issue, a support ticket or an AI chat. Two retries from the same IP stay linked as `<IP_1>`. A second address gets `<IP_2>`.

**One HTML file. Zero dependencies. Works offline.** · [MIT license](LICENSE)

![Example showing a failed request and retry with consistent labels](demo.png)

## Try it in 30 seconds

1. Save [index.html](index.html) using GitHub’s **Download raw file** button. Open the saved file in a modern browser.
2. Click **Try example**. Compare the two requests, then paste your own text.
3. Add internal names under **Also mask**, separated by commas. Review every line before copying.

The page has no analytics, network dependencies or application storage. Labels reset on each edit. The clipboard, browser extensions, session restore and device history are outside LogVeil’s control.

## Use the terminal

From the project directory with Node.js 22 or later, run

```sh
printf 'user=lee@example.org token=demo\n' | node cli.js
# user=<EMAIL_1> token=<SECRET_1>

node cli.js < debug.log > reviewed.txt
node cli.js --check < reviewed.txt
```

Check mode writes a distinct match count to stderr and exits 1 for matches or 0 for none. A zero does **not** establish that a log is safe. The CLI reads all input into memory. Use short excerpts and separate input and output files.

## What it catches

- Common password, API key and token fields, some provider tokens, JWT-like strings and PEM private keys
- Authorization and cookie headers, URL credentials
- Common email addresses, IPv4 addresses and home directory usernames
- Extra case-sensitive literal matches in the browser, applied after automatic rules

This is a pattern matcher. It can miss names, IPv6, encoded or split credentials, multiline values, unusual formats and secrets without recognizable labels. It can mask harmless version numbers or change JSON syntax. Labels preserve relationships and surrounding context can identify people. Review the result manually. If a real credential has been exposed, revoke or rotate it.

## Development

Run `node --test test.js` and `node build.js`. The build embeds [redact.js](redact.js) in [page.template](page.template) to generate the standalone page.

See [release notes](CHANGELOG.md), [contributing](CONTRIBUTING.md) and [security](SECURITY.md). Use synthetic logs only.
