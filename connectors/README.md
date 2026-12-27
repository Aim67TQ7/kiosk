# Postomega connectors

Python 3.10+ with the standard library. Run from the project root. Use **synthetic data** when trying a hosted demo. Keep real exports and output outside the project, on a trusted device. The JSON contains plaintext messages. Open it only in a trusted local instance.

```sh
python3 connectors/import_inbox.py --gmail ~/mail.mbox --outlook ~/order.eml \
  --slack ~/general.json --teams ~/planning.json --whatsapp ~/dispatch.txt \
  --me 'My Name' --me me@example.org --me U123 --output ~/postomega.json
```

Use any subset and repeat file flags for multiple exports. Without an output path JSON goes to standard output. An existing output file is never overwritten. Sender matching uses exact case-insensitive names, addresses or IDs. Include every alias you need. All other senders are treated as incoming.

| Flag | Input |
| --- | --- |
| --gmail, --outlook | EML or .mbox with Date headers. Prefers plain text. Skips attachments. Outlook also accepts Graph JSON. |
| --slack | One channel export JSON array, or a history response with messages. Use a channel filename or a dated JSON file inside the channel directory. |
| --teams | Graph chat messages as an array or a response with value. |
| --whatsapp | English iOS or Android text export, one file per chat. Use --day-first for day/month/year, otherwise month/day/year. |

Use unique filenames for each chat. Missing time zones are interpreted as UTC, so local timestamps may need adjustment. Only use exports you are entitled to process. Unsupported formats, missing permissions and invalid dates may halt an import. System notices, attachments, edits and deletions are not reliably represented. Identical WhatsApp entries in the same chat and timestamp may collapse. Mail threads use reply headers when available. IDs and threading across an API snapshot and an export can differ.

## Optional live snapshots

No network calls occur unless you pass a live flag. Supply your own short-lived access token through the named environment variable from a trusted credential manager. Do not place tokens in commands, source files or browser code. These are one-page GET requests without background polling, replies, mark-as-read actions or token refresh.

| Flag | Environment variable | Permission and maximum |
| --- | --- | --- |
| --live-gmail | POSTOMEGA_GMAIL_TOKEN | Gmail gmail.readonly, 20 inbox messages |
| --live-outlook | POSTOMEGA_GRAPH_TOKEN | Microsoft Graph delegated Mail.Read, 20 inbox messages |
| --live-teams CHAT_ID | POSTOMEGA_GRAPH_TOKEN | Graph delegated Chat.Read, 20 chat messages |
| --live-slack CHANNEL_ID | POSTOMEGA_SLACK_TOKEN | Slack conversations.history with an appropriate history scope, 15 messages excluding nested reply retrieval |

WhatsApp uses manual text exports only. Service quotas and access policies apply. Live reads are tested with fixtures only.

```sh
python3 connectors/import_inbox.py --live-outlook --me me@example.org --output ~/snapshot.json
python3 -m unittest discover -s connectors
```

The output array contains id, source, sender, subject, body, time (ISO 8601 UTC), thread and outgoing. Thread keys are pseudonymous to avoid copying raw email message IDs and provider conversation IDs into the JSON. Names, subjects and bodies can still contain sensitive information. Repeated IDs are combined in one run. Input is processed in memory, so use manageable excerpts.
