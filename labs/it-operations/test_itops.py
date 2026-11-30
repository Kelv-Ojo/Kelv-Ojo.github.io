import unittest
import sqlite3
import tempfile
from contextlib import closing
from pathlib import Path
from itops import load_lab, report, transition

class OperationsTests(unittest.TestCase):
    def setUp(self): self.db = load_lab()
    def tearDown(self): self.db.close()
    def test_fixture_totals(self):
        self.assertEqual(report(self.db)['summary'], {'assets': 4, 'tickets': 5, 'open': 3, 'unassigned_open': 1})
    def test_join_does_not_duplicate_assets(self):
        assets=report(self.db)['assets']
        self.assertEqual(len(assets),4)
        self.assertEqual(assets[0]['tickets'],2)
        self.assertEqual(assets[-1]['tickets'],0)
    def test_foreign_key_enforced(self):
        with self.assertRaises(sqlite3.IntegrityError): self.db.execute("INSERT INTO tickets VALUES ('BAD','UNKNOWN','New',1,1,NULL,NULL)")
    def test_duplicate_asset_rejected(self):
        with self.assertRaises(sqlite3.IntegrityError): self.db.execute("INSERT INTO assets VALUES ('LAB-01','Laptop','Active')")
    def test_close_requires_resolution(self):
        with self.assertRaises(sqlite3.IntegrityError): self.db.execute("UPDATE tickets SET state='Closed',resolution='' WHERE ticket_id='INC-01'")
    def test_priority_bounds(self):
        self.assertEqual([t['priority'] for t in report(self.db)['tickets']], [1,2,3,4,4])
        with self.assertRaises(sqlite3.IntegrityError): self.db.execute("UPDATE tickets SET impact=0 WHERE ticket_id='INC-01'")
    def test_transition_records_audit(self):
        transition(self.db,'INC-01','In Progress','Assigned for fictional investigation')
        self.assertEqual(self.db.execute('SELECT count(*) FROM audit').fetchone()[0],1)
    def test_invalid_skip_is_atomic(self):
        with self.assertRaises(ValueError): transition(self.db,'INC-01','Closed','Skipping investigation')
        self.assertEqual(self.db.execute("SELECT state FROM tickets WHERE ticket_id='INC-01'").fetchone()[0],'New')
        self.assertEqual(self.db.execute('SELECT count(*) FROM audit').fetchone()[0],0)
    def test_reopening_requires_reason_and_clears_resolution(self):
        with self.assertRaises(ValueError): transition(self.db,'INC-05','In Progress',' ')
        transition(self.db,'INC-05','In Progress','User reports fictional recurrence')
        self.assertIsNone(self.db.execute("SELECT resolution FROM tickets WHERE ticket_id='INC-05'").fetchone()[0])
    def test_unknown_ticket_and_sql_metacharacters(self):
        with self.assertRaises(ValueError): transition(self.db,"'; DROP TABLE tickets; --",'Closed','No matching ID')
        self.assertEqual(self.db.execute('SELECT count(*) FROM tickets').fetchone()[0],5)
    def test_backup_and_restore(self):
        with tempfile.TemporaryDirectory() as folder:
            path=Path(folder)/'lab.sqlite'
            with closing(sqlite3.connect(path)) as backup: self.db.backup(backup)
            with closing(sqlite3.connect(path)) as restored:
                restored.row_factory=sqlite3.Row
                self.assertEqual(report(restored),report(self.db))
    def test_checked_in_preview_matches_sql(self):
        import json
        from itops import ROOT
        self.assertEqual(json.loads((ROOT/'report.json').read_text()),report(self.db))

if __name__=='__main__': unittest.main()
