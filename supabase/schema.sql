CREATE TABLE emotion_records (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT now(),
  input_text  TEXT NOT NULL,
  emotion     TEXT NOT NULL,
  pressure_level INTEGER NOT NULL CHECK (pressure_level >= 1 AND pressure_level <= 10),
  summary     TEXT NOT NULL,
  strategy    TEXT NOT NULL,
  quick_action TEXT NOT NULL
);

CREATE INDEX idx_emotion_records_created_at ON emotion_records (created_at DESC);

-- 启用 RLS（anon key 必须）
ALTER TABLE emotion_records ENABLE ROW LEVEL SECURITY;

-- 允许 anon 用户读写
CREATE POLICY "允许所有人读取" ON emotion_records FOR SELECT USING (true);
CREATE POLICY "允许所有人写入" ON emotion_records FOR INSERT WITH CHECK (true);
