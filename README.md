# Postomega

![You built one automation. How many jobs did you inherit?](cover.png)

[Try the fictional inbox](https://postomega-i4d5.netlify.app/) · [The Ninth Waste](https://postomega-i4d5.netlify.app/story) · [Explore new roles](https://postomega-i4d5.netlify.app/#roles)

**You built one automation. When did you become the support desk, trainer and data steward?**

Open **New roles** to see requests for recurring work, quote the request that triggered a match, write an ownership plan or draft a question about scope. These are suggestions for review. Nothing is assigned automatically. Simple English-language rules look at the latest incoming message and recent context. They can miss indirect requests or flag work you already own.

One inbox for decisions that span channels. Start with the synthetic PO 7821 example. Receiving reports 96 parts in Slack, the supplier invoices 100 in Outlook, and Teams asks for a decision. Postomega surfaces the four-part discrepancy for a buyer to check.

## Run locally

Extract the project and open index.html, or run the following inside the project folder, then open http://127.0.0.1:8765 in a modern browser.

    python3 -m http.server 8765 --bind 127.0.0.1

Use a dedicated project folder. Never serve a folder containing your exports or credentials.

1. Click a channel or search by sender, subject or body. Click the same channel again to undo the filter.
2. Link two conversations to read them together. Split restores their original threads. The sample links are preconfigured. Imported threads require manual linking across sources.
3. Use Follow up to move work into Waiting. Due items return to the inbox within 30 seconds while the app is open. This is an in-app reminder only.
4. Suggest a reply, edit it, and choose Review & copy. Paste into the correct original conversation yourself. Nothing is sent automatically.

## Bring your own messages

See [connectors](connectors/README.md) to create a local JSON file from Gmail, Outlook, Slack, WhatsApp or Teams. Select **Import messages** in the local version. Limit 5,000 messages and 10 MB per file. This is a read-only snapshot viewer. No continuous sync or writeback. WhatsApp supports text exports only.

Sample edits persist in browser storage where supported. Never type private information into the sample inbox. Imported workspaces, including drafts and reminders, are memory-only and will be lost on reload. Keep plaintext exports outside the source folder. Use only data you are authorized to process.

## Analysis

The default rules run offline. The quantity check looks for a shared numeric PO and explicit matching units in one linked conversation, e.g. “Received 96 parts on PO 7821” and “Invoice lists 100 parts for PO 7821”. It shows the first discrepancy using the latest matching pair per PO and unit. It cannot reconcile separate lines, partial shipments or corrections reliably. Confirm every flag against original records. Marking a conversation done does not approve a transaction.

Optional local AI requires a running Ollama server and the llama3.2 model. Run `ollama pull llama3.2` and use the loopback web address above. On an ordinary conversation select **Use local AI**. Confirm to pass recent messages to the local model. Review its output for mistakes. Explicit quantity conflicts take precedence over generative summaries.

## Tests and credits

Run `node --test tests/*.js` and `python3 -m unittest discover -s connectors`. Tests use fictional messages and mock network responses. Browser assets include Inter and Lucide icons under the licenses in assets/. Service names identify compatible imports and do not imply affiliation.
