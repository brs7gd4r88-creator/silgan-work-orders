-- Line mechanics (Lines 1-8, 3 shifts each)
insert into people (name, "group", line_number, shift) values
  ('Line 1 — Day Mechanic', 'line', 1, 'day'),
  ('Line 1 — Swing Mechanic', 'line', 1, 'swing'),
  ('Line 1 — Graveyard Mechanic', 'line', 1, 'graveyard'),
  ('Line 2 — Day Mechanic', 'line', 2, 'day'),
  ('Line 2 — Swing Mechanic', 'line', 2, 'swing'),
  ('Line 2 — Graveyard Mechanic', 'line', 2, 'graveyard'),
  ('Line 3 — Day Mechanic', 'line', 3, 'day'),
  ('Line 3 — Swing Mechanic', 'line', 3, 'swing'),
  ('Line 3 — Graveyard Mechanic', 'line', 3, 'graveyard'),
  ('Line 4 — Day Mechanic', 'line', 4, 'day'),
  ('Line 4 — Swing Mechanic', 'line', 4, 'swing'),
  ('Line 4 — Graveyard Mechanic', 'line', 4, 'graveyard'),
  ('Line 5 — Day Mechanic', 'line', 5, 'day'),
  ('Line 5 — Swing Mechanic', 'line', 5, 'swing'),
  ('Line 5 — Graveyard Mechanic', 'line', 5, 'graveyard'),
  ('Line 6 — Day Mechanic', 'line', 6, 'day'),
  ('Line 6 — Swing Mechanic', 'line', 6, 'swing'),
  ('Line 6 — Graveyard Mechanic', 'line', 6, 'graveyard'),
  ('Line 7 — Day Mechanic', 'line', 7, 'day'),
  ('Line 7 — Swing Mechanic', 'line', 7, 'swing'),
  ('Line 7 — Graveyard Mechanic', 'line', 7, 'graveyard'),
  ('Line 8 — Day Mechanic', 'line', 8, 'day'),
  ('Line 8 — Swing Mechanic', 'line', 8, 'swing'),
  ('Line 8 — Graveyard Mechanic', 'line', 8, 'graveyard');

-- Shop
insert into people (name, "group") values
  ('Taylor', 'shop'),
  ('Kevin', 'shop');

-- Management
insert into people (name, title, "group") values
  ('Jacob', 'Plant Manager', 'management'),
  ('Miguel', 'Shop Manager', 'management'),
  ('Mike', 'Plant Superintendent', 'management'),
  ('Mike', 'Assembly Supervisor', 'management'),
  ('Tony', 'Assembly Manager', 'management'),
  ('Frankie', 'Supervisor', 'management');
