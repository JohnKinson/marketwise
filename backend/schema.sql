CREATE TABLE IF NOT EXISTS comparisons (
 owner TEXT NOT NULL,
 id TEXT NOT NULL,
 saved_at TEXT NOT NULL,
 answers TEXT NOT NULL CHECK (json_valid(answers) AND length(answers)<=2048),
 PRIMARY KEY(owner,id)
);
CREATE INDEX IF NOT EXISTS saved_by_user ON comparisons(owner,saved_at DESC);
