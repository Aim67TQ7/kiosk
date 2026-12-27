"""Read local exports or explicitly requested API snapshots into Postomega JSON."""
import argparse
import base64
from datetime import datetime, timezone
from email import policy
from email.parser import BytesParser
from email.utils import parsedate_to_datetime, parseaddr
import hashlib
from html.parser import HTMLParser
import json
import mailbox
import os
from pathlib import Path
import re
import sys
from urllib.parse import quote, urlencode
from urllib.request import build_opener, HTTPRedirectHandler, Request


class Plain(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.skip = False

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)

    def handle_starttag(self, tag, attrs):
        if tag in ('style', 'script'):
            self.skip = True
        if tag in ('br', 'p', 'div', 'li'):
            self.parts.append('\n')

    def handle_endtag(self, tag):
        if tag in ('style', 'script'):
            self.skip = False


def plain(html):
    parser = Plain()
    parser.feed(html)
    parser.close()
    return ''.join(parser.parts).strip()


def message(source, who, subject, body, stamp, thread, key, me, address=''):
    if stamp.tzinfo is None:
        stamp = stamp.replace(tzinfo=timezone.utc)
    iso = stamp.astimezone(timezone.utc).isoformat()
    uid = hashlib.sha256(json.dumps([source, key or [who, iso, subject, body]]).encode()).hexdigest()
    # Thread identifiers can include personal email addresses or provider IDs.
    group = hashlib.sha256((thread or uid).encode()).hexdigest()[:24]
    return dict(id=source.lower() + '-' + uid[:24], source=source, sender=who or 'Unknown',
                subject=subject or '(no subject)', body=body.strip(), time=iso,
                thread=source + ':' + group, outgoing=any(
                    name.casefold() in me for name in (who, address) if name))


def email_record(raw, source, me, thread=None, key=None):
    item = BytesParser(policy=policy.default).parsebytes(raw)
    who, address = parseaddr(str(item.get('From', '')))
    part = item.get_body(preferencelist=('plain', 'html'))
    body = ''
    if part:
        try:
            body = part.get_content()
        except LookupError:
            body = part.get_payload(decode=True).decode('utf-8', errors='replace')
        if part.get_content_subtype() == 'html':
            body = plain(body)
    mid = str(item.get('Message-ID', ''))
    refs = str(item.get('References') or item.get('In-Reply-To') or mid).split()
    return message(source, who or address, str(item.get('Subject', '')), body,
                   parsedate_to_datetime(str(item.get('Date', ''))),
                   thread or (refs[0] if refs else ''), mid or key, me, address)


def mail_file(path, source, me):
    if path.suffix.lower() == '.mbox':
        box = mailbox.mbox(str(path), create=False)
        try:
            for key in box.keys():
                yield email_record(box.get_bytes(key), source, me)
        finally:
            box.close()
    else:
        yield email_record(path.read_bytes(), source, me)


# iOS and Android English exports. Preserve continuation lines and ignore notices.
START = re.compile(r'^\[?(\d{1,2})[./-](\d{1,2})[./-](\d{2,4}),?\s+'
                   r'(\d{1,2}:\d\d(?::\d\d)?)\s*([AP]M)?\]?\s+(?:-\s+)?(.*)$', re.I)


def whatsapp(data, chat, me, day_first):
    current = None
    for line in data.splitlines():
        match = START.match(line.replace('\u200e', '').replace('\u202f', ' '))
        if not match:
            if current:
                current['body'] += '\n' + line
            continue
        if current:
            yield current
            current = None
        a, b, year, clock, suffix, rest = match.groups()
        who, sep, body = rest.partition(': ')
        if not sep:
            continue
        month, day = (b, a) if day_first else (a, b)
        mask = '%m/%d/' + ('%y' if len(year) == 2 else '%Y')
        mask += ' %I:%M' if suffix else ' %H:%M'
        if clock.count(':') == 2:
            mask += ':%S'
        if suffix:
            mask += ' %p'
        stamp = datetime.strptime(f'{month}/{day}/{year} {clock} {suffix or ""}'.strip(), mask)
        current = message('WhatsApp', who, chat, body, stamp, chat, [chat, who, stamp.isoformat(), body], me)
    if current:
        yield current


def slack(items, channel, me):
    for item in items:
        if item.get('type', 'message') != 'message' or item.get('subtype') in ('message_deleted', 'message_changed'):
            continue
        user = item.get('user', '')
        who = item.get('username') or user or item.get('bot_id')
        ts = item['ts']
        yield message('Slack', who, '#' + channel, item.get('text', ''),
                      datetime.fromtimestamp(float(ts), timezone.utc),
                      channel + ':' + str(item.get('thread_ts') or ts), [channel, ts], me, user)


def graph(items, source, chat, me):
    for item in items:
        if item.get('deletedDateTime') or item.get('isDraft'):
            continue
        info = item.get('from') or {}
        body = item['body']
        text = body.get('content') or ''
        if body.get('contentType', '').lower() == 'html':
            text = plain(text)
        if source == 'Teams':
            sender = info.get('user') or info.get('application') or {}
            who, address = sender.get('displayName'), sender.get('id')
            thread = item.get('chatId') or chat
            subject = item.get('subject') or chat
            stamp = item['createdDateTime']
        else:
            sender = info.get('emailAddress', {})
            address = sender.get('address')
            who = sender.get('name') or address
            thread = item.get('conversationId') or item['id']
            subject = item.get('subject')
            stamp = item.get('receivedDateTime') or item['sentDateTime']
        yield message(source, who, subject, text, datetime.fromisoformat(stamp.replace('Z', '+00:00')),
                      thread, [thread, item['id']], me, address)


def local(source, path, me, day_first):
    if source in ('Gmail', 'Outlook') and path.suffix.lower() != '.json':
        return mail_file(path, source, me)
    data = path.read_text(encoding='utf-8-sig')
    if source == 'WhatsApp':
        return whatsapp(data, path.stem, me, day_first)
    items = json.loads(data)
    if source == 'Slack':
        channel = path.parent.name if re.fullmatch(r'\d{4}-\d{2}-\d{2}', path.stem) else path.stem
        return slack(items if isinstance(items, list) else items['messages'], channel, me)
    if source in ('Teams', 'Outlook'):
        return graph(items if isinstance(items, list) else items['value'], source, path.stem, me)
    raise ValueError('Unsupported format')


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def read_api(service, endpoint, **query):
    base = {'GMAIL': 'https://gmail.googleapis.com/gmail/v1/users/me/',
            'GRAPH': 'https://graph.microsoft.com/v1.0/',
            'SLACK': 'https://slack.com/api/'}[service]
    token = os.environ['POSTOMEGA_' + service + '_TOKEN']
    request = Request(base + endpoint + '?' + urlencode(query),
                      headers={'Authorization': 'Bearer ' + token})
    with build_opener(NoRedirect()).open(request, timeout=20) as response:
        data = json.load(response)
    if data.get('ok') is False:
        raise ValueError('Service refused read')
    return data


def live(source, target, me):
    if source == 'Gmail':
        listing = read_api('GMAIL', 'messages', labelIds='INBOX', maxResults=20)
        for ref in listing.get('messages', []):
            item = read_api('GMAIL', 'messages/' + quote(ref['id'], safe=''), format='raw')
            yield email_record(base64.urlsafe_b64decode(item['raw'] + '==='), source, me,
                               item.get('threadId'), item['id'])
    elif source == 'Slack':
        result = read_api('SLACK', 'conversations.history', channel=target, limit=15)
        yield from slack(result['messages'], target, me)
    else:
        path = 'me/mailFolders/inbox/messages' if source == 'Outlook' else 'chats/' + quote(target, safe='') + '/messages'
        result = read_api('GRAPH', path, **{'$top': 20})
        yield from graph(result['value'], source, target, me)


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    sources = ['Gmail', 'Outlook', 'Slack', 'WhatsApp', 'Teams']
    for source in sources:
        parser.add_argument('--' + source.lower(), action='append', type=Path, metavar='FILE', default=[])
    parser.add_argument('--live-gmail', action='store_true')
    parser.add_argument('--live-outlook', action='store_true')
    parser.add_argument('--live-slack', metavar='CHANNEL_ID')
    parser.add_argument('--live-teams', metavar='CHAT_ID')
    parser.add_argument('--day-first', action='store_true', help='WhatsApp dates use D/M/Y')
    parser.add_argument('--me', action='append', default=[], help='Your exact sender name, address or ID')
    parser.add_argument('--output', type=Path, help='Create a new JSON file. Defaults to stdout.')
    args = parser.parse_args()
    me = {item.casefold() for item in args.me}
    unique = {}
    for source in sources:
        for path in getattr(args, source.lower()):
            for row in local(source, path, me, args.day_first):
                unique[row['id']] = row
        target = getattr(args, 'live_' + source.lower(), None)
        if target:
            for row in live(source, target, me):
                unique[row['id']] = row
    if not unique:
        parser.error('No messages found. Check export format and source selection.')
    data = json.dumps(sorted(unique.values(), key=lambda item: item['time']), ensure_ascii=False, indent=2)
    if args.output:
        with os.fdopen(os.open(args.output, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600), 'w', encoding='utf-8') as fp:
            fp.write(data + '\n')
    else:
        print(data)


if __name__ == '__main__':
    try:
        main()
    except FileExistsError:
        sys.exit('Output already exists. Choose a new filename.')
    except Exception as exc:
        sys.exit(f'Import failed ({type(exc).__name__}). Check format, dates, paths, token and permissions.')
