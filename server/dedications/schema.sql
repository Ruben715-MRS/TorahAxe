CREATE TABLE IF NOT EXISTS dedications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    name TEXT NOT NULL,
    link TEXT NOT NULL,
    parent TEXT NOT NULL,
    start_date TEXT NOT NULL,            -- AAAA-MM-JJ, inclus
    end_date TEXT NOT NULL,              -- AAAA-MM-JJ, inclus (égal à start_date pour un seul jour)
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS dedications_dates ON dedications (status, start_date, end_date);
