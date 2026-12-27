import base64
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

import import_inbox as inbox

MAIL = b"""From: Mika <mika@example.org>
Date: Tue, 01 Apr 2025 10:00:00 +0100
Message-ID: <first@example.org>
Subject: Line 4
Content-Type: text/html; charset=utf-8

<p>Is it ready?</p><script>ignored()</script>
"""
CHAT = {'id':'m1','chatId':'c1','createdDateTime':'2025-04-01T09:00:00Z',
        'from':{'user':{'displayName':'Lee','id':'42'}},
        'body':{'contentType':'html','content':'<p>Yes &amp; yes</p>'}}
SLACK = [{'ts':'100.010','user':'U1','text':'Ready?'},{'ts':'105','thread_ts':'100.010','user':'U2','text':'Yes'}]


class ImportTests(unittest.TestCase):
    def test_reply(self):
        sent = inbox.email_record(MAIL,'Gmail',{'mika@example.org'})
        reply = inbox.email_record(b'In-Reply-To: <first@example.org>\n' + MAIL.replace(b'first',b'second'),'Gmail',set())
        self.assertEqual(sent['thread'],reply['thread'])
        self.assertNotEqual(sent['id'],reply['id'])
        self.assertTrue(sent['outgoing'])
        self.assertNotIn('first@example.org', json.dumps(sent))
        self.assertEqual(sent['body'],'Is it ready?')
        self.assertEqual(sent['time'],'2025-04-01T09:00:00+00:00')

    def test_whatsapp(self):
        data='[31/12/25, 4:01:02\u202fPM] Ana: hi\ncontinued\n31/12/25, 16:03 - Kai: yes'
        first,second = inbox.whatsapp(data,'Team',{'ana'},True)
        self.assertEqual(first['body'],'hi\ncontinued')
        self.assertTrue(first['outgoing'])
        self.assertFalse(second['outgoing'])
        self.assertEqual(first['time'],'2025-12-31T16:01:02+00:00')

    def test_slack(self):
        a,b=inbox.slack(SLACK,'team',{'u1'})
        self.assertTrue(a['outgoing'])
        self.assertEqual(a['thread'],b['thread'])

    def test_graph(self):
        a,=inbox.graph([CHAT],'Teams','group',{'42'})
        self.assertEqual(a['body'],'Yes & yes')
        self.assertTrue(a['outgoing'])
        item={'id':'1','conversationId':'C','body':{'content':'go'},'receivedDateTime':'2026-01-01T00:00:00Z'}
        b,=inbox.graph([item],'Outlook','Inbox',set())
        self.assertTrue(b['thread'].startswith('Outlook:'))
        self.assertNotEqual(b['thread'], 'Outlook:C')

    @patch('import_inbox.read_api')
    def test_read_only_snapshot(self,api):
        api.side_effect=[{'messages':[{'id':'1'}]}, {'id':'1','raw':base64.urlsafe_b64encode(MAIL).decode()},
                         {'value':[CHAT]}, {'messages':SLACK}]
        self.assertEqual(next(inbox.live('Gmail',True,set()))['sender'],'Mika')
        self.assertEqual(next(inbox.live('Teams','room',set()))['sender'],'Lee')
        self.assertEqual(next(inbox.live('Slack','team',set()))['sender'],'U1')

    @patch('import_inbox.live')
    def test_live_requires_complete_switch(self, live):
        with patch.object(sys, 'argv', ['import_inbox.py', '--live-g']), patch('sys.stderr'):
            with self.assertRaises(SystemExit):
                inbox.main()
        live.assert_not_called()

    def test_end_to_end(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            (root/'in.mbox').write_bytes(b'From sender@example.org Tue Apr 01 10:00:00 2025\n'+MAIL)
            (root/'in.eml').write_bytes(MAIL)
            (root/'in.txt').write_text('1/2/25, 07:00 - Lee: Done')
            (root/'s.json').write_text(json.dumps(SLACK))
            (root/'t.json').write_text(json.dumps({'value':[CHAT]}))
            command=[sys.executable,inbox.__file__,'--gmail','in.mbox','--gmail','in.mbox','--outlook','in.eml',
                     '--slack','s.json','--teams','t.json','--whatsapp','in.txt','--output','mail.json']
            subprocess.run(command,cwd=root,check=True)
            result=json.loads((root/'mail.json').read_text())
            self.assertEqual(len(result),6)
            self.assertEqual(len({r['source'] for r in result}),5)
            self.assertEqual(set(result[0]),set('id source sender subject body time thread outgoing'.split()))
            self.assertNotEqual(subprocess.run(command,cwd=root,capture_output=True).returncode,0)


if __name__=='__main__':
    unittest.main()
