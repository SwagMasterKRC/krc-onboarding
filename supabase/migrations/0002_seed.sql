-- KRC Onboarding — Seed starter content
-- Run after 0001_initial.sql. Replace content_ref values with real Loom IDs
-- (or YouTube IDs, or full URLs) as you add actual training content.
--
-- Video content_ref formats (all work):
--   "loom:abc123..."                          Loom, explicit prefix
--   "https://www.loom.com/share/abc123..."    Loom share URL
--   "yt:dQw4w9WgXcQ"                          YouTube, explicit prefix
--   "dQw4w9WgXcQ"                             bare 11-char YouTube ID

insert into public.modules (id, title, category, duration_label, sort_order) values
  ('m1', 'Welcome to KRC',                   'Orientation', '15 min', 1),
  ('m2', 'Safety & Shop Floor Protocol',     'Safety',      '45 min', 2),
  ('m3', 'FANUC Fundamentals',               'Technical',   '2 hrs',  3),
  ('m4', 'Universal Robots Platform',        'Technical',   '90 min', 4),
  ('m5', 'Client Project Workflow',          'Process',     '30 min', 5);

insert into public.module_items (id, module_id, item_type, title, duration_label, content_ref, sort_order) values
  -- Module 1
  ('m1-v1', 'm1', 'video', 'CEO Welcome Message',              '4:21',         'REPLACE_WITH_LOOM_ID',  1),
  ('m1-d1', 'm1', 'pdf',   'Employee Handbook',                'Read',         'handbook.pdf',          2),
  ('m1-q1', 'm1', 'quiz',  'Orientation Check',                '3 questions',  'm1-q1',                 3),
  -- Module 2
  ('m2-v1', 'm2', 'video', 'PPE and Lockout/Tagout',           '12:08',        'REPLACE_WITH_LOOM_ID',  1),
  ('m2-v2', 'm2', 'video', 'Working Around Active Robots',     '9:47',         'REPLACE_WITH_LOOM_ID',  2),
  ('m2-p1', 'm2', 'deck',  'KRC Safety Standards',             '32 slides',    'safety-standards.pptx', 3),
  ('m2-q1', 'm2', 'quiz',  'Safety Certification',             '10 questions', 'm2-q1',                 4),
  -- Module 3
  ('m3-v1', 'm3', 'video', 'Teach Pendant Overview',           '18:33',        'REPLACE_WITH_LOOM_ID',  1),
  ('m3-v2', 'm3', 'video', 'Frames, Positions, and Registers', '24:12',        'REPLACE_WITH_LOOM_ID',  2),
  ('m3-p1', 'm3', 'deck',  'TP Programming Basics',            '48 slides',    'tp-basics.pptx',        3),
  ('m3-d1', 'm3', 'pdf',   'KRC Programming Style Guide',      'Read',         'style-guide.pdf',       4),
  ('m3-q1', 'm3', 'quiz',  'FANUC Knowledge Check',            '15 questions', 'm3-q1',                 5),
  -- Module 4
  ('m4-v1', 'm4', 'video', 'Polyscope 5 Walkthrough',          '22:15',        'REPLACE_WITH_LOOM_ID',  1),
  ('m4-p1', 'm4', 'deck',  'UR20 Integration Patterns',        '36 slides',    'ur20-patterns.pptx',    2),
  ('m4-q1', 'm4', 'quiz',  'UR Platform Check',                '8 questions',  'm4-q1',                 3),
  -- Module 5
  ('m5-v1', 'm5', 'video', 'From Kickoff to FAT',              '15:44',        'REPLACE_WITH_LOOM_ID',  1),
  ('m5-d1', 'm5', 'pdf',   'Documentation Standards',          'Read',         'doc-standards.pdf',     2);
