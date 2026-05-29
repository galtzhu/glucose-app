-- ============================================================
-- 糖记 · GI 食品库与餐食记录扩展
-- 这是下一阶段迁移脚本。先建本地食品表，再让 Dify Agent 基于表内数据解释，
-- 避免大模型直接编造 GI 数值。
-- ============================================================

-- 公共食品 GI 主表：所有用户共享，只读展示。
create table if not exists public.food_gi_items (
  id                uuid primary key default gen_random_uuid(),
  canonical_name    text not null unique,
  name_zh           text,
  name_en           text,
  category          text not null default 'other',
  gi                numeric,
  gi_level          text generated always as (
    case
      when gi is null then null
      when gi <= 55 then 'low'
      when gi <= 69 then 'medium'
      else 'high'
    end
  ) stored,
  carbs_per_100g    numeric,
  source            text not null default 'local',
  source_ref        text,
  confidence        numeric not null default 0.8,
  notes             text default '',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists idx_food_gi_items_name_zh on public.food_gi_items using gin (to_tsvector('simple', coalesce(name_zh, '')));
create index if not exists idx_food_gi_items_name_en on public.food_gi_items using gin (to_tsvector('simple', coalesce(name_en, '')));
create index if not exists idx_food_gi_items_category on public.food_gi_items (category);

-- 食品别名：用于把“白米饭/米饭/熟米饭”等映射到同一食品。
create table if not exists public.food_aliases (
  id          uuid primary key default gen_random_uuid(),
  food_id     uuid not null references public.food_gi_items(id) on delete cascade,
  alias       text not null,
  lang        text not null default 'zh',
  created_at  timestamptz not null default now(),
  unique (food_id, alias)
);

create index if not exists idx_food_aliases_alias on public.food_aliases using gin (to_tsvector('simple', alias));

-- 用户餐食记录：每个用户只能读写自己的餐食。
create table if not exists public.meal_records (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  eaten_at    timestamptz not null,
  raw_text    text not null default '',
  note        text default '',
  created_at  timestamptz not null default now()
);

create index if not exists idx_meal_records_user_time on public.meal_records (user_id, eaten_at desc);

-- 餐食明细：保留 food snapshot，避免未来食品库改名或修订 GI 后历史报告漂移。
create table if not exists public.meal_items (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users(id) on delete cascade,
  meal_id            uuid not null references public.meal_records(id) on delete cascade,
  food_id            uuid references public.food_gi_items(id) on delete set null,
  food_name_snapshot text not null,
  grams              numeric,
  estimated_carbs    numeric,
  gi                 numeric,
  estimated_gl       numeric generated always as (
    case
      when gi is null or estimated_carbs is null then null
      else round((gi * estimated_carbs / 100.0)::numeric, 1)
    end
  ) stored,
  note               text default '',
  created_at         timestamptz not null default now()
);

create index if not exists idx_meal_items_user_meal on public.meal_items (user_id, meal_id);
create index if not exists idx_meal_items_food on public.meal_items (food_id);

-- RLS：食品库公共可读；餐食记录按 user_id 隔离。
alter table public.food_gi_items enable row level security;
alter table public.food_aliases enable row level security;
alter table public.meal_records enable row level security;
alter table public.meal_items enable row level security;

drop policy if exists "read_food_gi_items" on public.food_gi_items;
create policy "read_food_gi_items" on public.food_gi_items
  for select using (true);

drop policy if exists "read_food_aliases" on public.food_aliases;
create policy "read_food_aliases" on public.food_aliases
  for select using (true);

drop policy if exists "own_meal_records" on public.meal_records;
create policy "own_meal_records" on public.meal_records
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own_meal_items" on public.meal_items;
create policy "own_meal_items" on public.meal_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 示例数据仅用于验证结构，正式 GI 库需要你确认数据来源、授权和口径后再批量导入。
insert into public.food_gi_items (canonical_name, name_zh, name_en, category, gi, carbs_per_100g, source, source_ref, confidence, notes)
values
  ('white rice, cooked', '白米饭', 'White rice, cooked', 'grain', 73, 25.9, 'local_seed', 'example', 0.5, '示例值，正式使用前需替换为已审核来源'),
  ('apple, raw', '苹果', 'Apple, raw', 'fruit', 36, 13.8, 'local_seed', 'example', 0.5, '示例值，正式使用前需替换为已审核来源')
on conflict do nothing;
