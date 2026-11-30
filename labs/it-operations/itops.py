"""New personal lab, 2026. Synthetic fixtures; not recovered coursework or an ITIL tool."""
from pathlib import Path
import csv
import json
import sqlite3
import argparse

ROOT = Path(__file__).resolve().parent
TRANSITIONS = {'New': {'In Progress'}, 'In Progress': {'Resolved'}, 'Resolved': {'Closed', 'In Progress'}, 'Closed': {'In Progress'}}

def load_lab():
    db = sqlite3.connect(':memory:')
    db.row_factory = sqlite3.Row
    db.executescript((ROOT / 'schema.sql').read_text(encoding='utf-8'))
    with db:
        for table, fields in [('assets', ['asset_id', 'category', 'status']), ('tickets', ['ticket_id', 'asset_id', 'state', 'impact', 'urgency', 'owner', 'resolution'])]:
            with (ROOT / 'fixtures' / f'{table}.csv').open(encoding='utf-8', newline='') as stream:
                rows = csv.DictReader(stream)
                if rows.fieldnames != fields:
                    raise ValueError(f'Unexpected {table} schema')
                for row in rows:
                    db.execute(f"INSERT INTO {table} VALUES ({','.join('?' for _ in fields)})", [row[f] or None for f in fields])
    return db

def transition(db, ticket_id, next_state, reason):
    if not reason or not reason.strip():
        raise ValueError('Record a resolution or reopening reason')
    row = db.execute('SELECT state,resolution FROM tickets WHERE ticket_id=?', (ticket_id,)).fetchone()
    if row is None:
        raise ValueError('Unknown ticket')
    if next_state not in TRANSITIONS[row['state']]:
        raise ValueError('Invalid transition')
    resolution = reason.strip() if next_state in {'Resolved', 'Closed'} else None
    with db:
        db.execute('UPDATE tickets SET state=?,resolution=? WHERE ticket_id=?', (next_state, resolution, ticket_id))
        db.execute('INSERT INTO audit(ticket_id,old_state,new_state,reason) VALUES (?,?,?,?)', (ticket_id, row['state'], next_state, reason.strip()))

def report(db):
    tickets = [dict(r) for r in db.execute("SELECT *,min(4,impact+urgency-1) AS priority FROM tickets ORDER BY priority,ticket_id")]
    # Aggregate tickets before joining to avoid counting an asset once per incident.
    assets = [dict(r) for r in db.execute('''WITH workload AS (
        SELECT asset_id,count(*) AS tickets FROM tickets GROUP BY asset_id)
        SELECT a.*,coalesce(w.tickets,0) AS tickets FROM assets a
        LEFT JOIN workload w ON a.asset_id=w.asset_id ORDER BY a.asset_id''')]
    return {'scope': 'Synthetic personal IT operations lab; no business outcomes',
            'priority_rule': 'P=min(4, impact+urgency-1); fictional matrix, not an ITIL mandate',
            'assets': assets, 'tickets': tickets,
            'summary': {'assets': len(assets), 'tickets': len(tickets),
                        'open': sum(t['state'] in {'New', 'In Progress'} for t in tickets),
                        'unassigned_open': sum(t['state'] in {'New', 'In Progress'} and t['owner'] is None for t in tickets)}}

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, help='New JSON path; existing files are never overwritten')
    args = parser.parse_args()
    db = load_lab()
    try:
        payload = json.dumps(report(db), indent=2)
        if args.output:
            with args.output.open('x', encoding='utf-8') as stream:
                stream.write(payload + '\n')
        else:
            print(payload)
    finally:
        db.close()
