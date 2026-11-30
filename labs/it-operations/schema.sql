PRAGMA foreign_keys=ON;
CREATE TABLE assets (
 asset_id TEXT PRIMARY KEY NOT NULL CHECK(length(trim(asset_id))>0),
 category TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('Active','Retired'))
);
CREATE TABLE tickets (
 ticket_id TEXT PRIMARY KEY NOT NULL,
 asset_id TEXT REFERENCES assets(asset_id),
 state TEXT NOT NULL CHECK(state IN ('New','In Progress','Resolved','Closed')),
 impact INTEGER NOT NULL CHECK(impact BETWEEN 1 AND 3),
 urgency INTEGER NOT NULL CHECK(urgency BETWEEN 1 AND 3),
 owner TEXT,
 resolution TEXT,
 CHECK(state NOT IN ('Resolved','Closed') OR length(trim(coalesce(resolution,'')))>0)
);
CREATE TABLE audit (
 event_id INTEGER PRIMARY KEY,
 ticket_id TEXT NOT NULL REFERENCES tickets(ticket_id),
 old_state TEXT NOT NULL,
 new_state TEXT NOT NULL,
 reason TEXT NOT NULL CHECK(length(trim(reason))>0)
);
