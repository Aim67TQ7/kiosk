# Postomega

**You built the automation. Who agreed to be on call?**

[Take the AI role audit](https://postomega-i4d5.netlify.app/audit) · [Watch the 28-second walkthrough](https://postomega-i4d5.netlify.app/demo.mp4) · [Try the inbox](https://postomega-i4d5.netlify.app/) · [See new roles](https://postomega-i4d5.netlify.app/#roles) · [Download the source ZIP](https://github.com/Aim67TQ7/kiosk/archive/refs/heads/postomega.zip)

Postomega brings related messages from different channels into one conversation. It highlights decisions that need a person and flags requests that could quietly become a new job.

![You built one automation. How many jobs did you inherit?](cover.png)

## Try it with fictional data

1. **[Audit your role](https://postomega-i4d5.netlify.app/audit).** Answer five questions about the work you picked up and the hours it takes each week. Copy a conversation starter to discuss who owns it.
2. **[Open New roles](https://postomega-i4d5.netlify.app/#roles).** Select **Production support**. Read the Slack request to monitor failed runs after launch. Choose **Review ownership** to record a plan or **Draft a question** to clarify coverage.
3. **[Open the inbox](https://postomega-i4d5.netlify.app/)** and search for `7821`. Receiving counted 96 parts in Slack. The invoice in Outlook lists 100. Teams asks whether to release it. The buyer sees the four-part difference alongside the messages.

## The Ninth Waste

Somebody had to count the parts. Why did somebody else have to carry that count from a screen to a spreadsheet to an email? I call that digital motion [the Ninth Waste](https://postomega-i4d5.netlify.app/story).

Now imagine you automate the handoff. By Friday you’re watching failed runs, cleaning up supplier data and training the next shift. The original copy job disappeared. Three new responsibilities landed in your inbox. Postomega gives you the exact request to bring to the conversation about who should do that work.

## Run locally

Extract the [branch ZIP](https://github.com/Aim67TQ7/kiosk/archive/refs/heads/postomega.zip) and open `index.html` in a modern browser. No build step or model is required. Or clone just this branch and run a local server with Python 3.10 or later.

```sh
git clone --single-branch --branch postomega https://github.com/Aim67TQ7/kiosk.git postomega
cd postomega
python3 -m http.server 8765 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8765/). Keep your message exports and credentials outside the served directory.

## Bring your own messages

Use the [import tools](connectors/README.md) to convert authorized Gmail, Outlook, Slack, Teams or WhatsApp exports into a local JSON file. Select **Import messages** in the local app. The limit is 5,000 messages and 10 MB per file. WhatsApp accepts text exports only.

- **Imports are snapshots.** Link related threads manually across channels. Split restores the original threads. The demo starts with sample links already in place.
- **Review before replying.** Edit the suggestion, select **Review & copy** and paste it into the original channel yourself. Postomega never sends a message, assigns a job or approves a transaction.
- **Reminders run in the open app.** Follow up moves a conversation to Waiting. Due items return to the inbox within 30 seconds while the app is running.
- **Keep private information local.** Use fictional data on the hosted site. The local demo can save sample edits in browser storage. Imported messages, drafts and reminders stay in memory and disappear on reload. Export files on disk are plaintext.

## How it works

English-language rules look for a recurring request in the latest incoming message and a reference to automation in recent context. Indirect requests may be missed and existing responsibilities may be flagged. Check the quoted text before deciding.

The quantity check compares explicit counts with a shared numeric purchase order and matching units in a linked conversation. It shows the first discrepancy using the latest matching pair per order and unit. Check the original records for partial shipments, corrections and separate line items.

Optional AI summaries use a local Ollama server. Run `ollama pull llama3.2`, start Ollama and open the local server above. On an ordinary conversation, select **Use local AI** and confirm before sharing recent messages with the model. Verify its summary. Quantity conflicts take priority.

## Project and tests

Postomega lives on the [postomega branch](https://github.com/Aim67TQ7/kiosk/tree/postomega) of [Aim67TQ7/kiosk](https://github.com/Aim67TQ7/kiosk). GitHub counts stars for the entire kiosk repository across all branches.

Run `node --test tests/*.js` and `python3 -m unittest discover -s connectors` from the project folder. Tests use fictional messages and mock network responses. Inter and Lucide licenses are in `assets/`. Service names identify compatible imports and do not imply affiliation.
