-- ============================================================
-- 糖记 · Supabase 数据库结构
-- 在 Supabase 控制台 → SQL Editor 里整段粘贴运行一次即可
-- 设计要点：
--   1. 多用户隔离：每张表都带 user_id，行级安全(RLS)保证只能读写自己的数据
--   2. 测量计划稳定ID + 软删除：slot 用 slot_key 作为永不变的语义锚点，
--      删除只置 archived=true，恢复时复用同一行，历史数据永不断裂
--   3. 记录关联 slot_key（而非显示名），改名/隐藏/恢复都不影响数据连贯性
-- ============================================================

-- 测量计划表：每个用户一套可配置的时间点
create table if not exists public.glucose_slots (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  slot_key    text not null,              -- 稳定语义ID，如 'lunch_2h'；用户自建的用 'custom_xxx'
  label       text not null,              -- 显示名，用户可随意改，如 '午餐后2小时'
  kind        text not null default 'other', -- fasting | post | other（趋势分组与兜底）
  low         numeric not null default 4.4,  -- 该时间点达标下限（按医嘱可改）
  high        numeric not null default 10.0, -- 该时间点达标上限
  daily       boolean not null default false,-- 是否每日必测（进今日待测清单）
  sort_order  integer not null default 0,    -- 显示排序
  archived    boolean not null default false,-- 软删除：true=已隐藏，但历史数据仍可关联
  created_at  timestamptz not null default now(),
  -- 同一用户下 slot_key 唯一：保证删了再加回来是「同一个」时间点
  unique (user_id, slot_key)
);

-- 血糖记录表
create table if not exists public.glucose_records (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  slot_key    text not null,              -- 关联 glucose_slots.slot_key（稳定锚点，不存显示名）
  value       numeric not null,           -- 血糖值 mmol/L
  measured_at timestamptz not null,       -- 测量时间
  note        text default '',
  created_at  timestamptz not null default now()
);

create index if not exists idx_records_user_time on public.glucose_records (user_id, measured_at desc);
create index if not exists idx_slots_user on public.glucose_slots (user_id, sort_order);

-- ============================================================
-- 行级安全 (Row Level Security)：核心安全保障
-- 没有这段，任何登录用户都能读到别人的数据
-- ============================================================
alter table public.glucose_slots enable row level security;
alter table public.glucose_records enable row level security;

-- 每个用户只能操作自己的数据
create policy "own_slots" on public.glucose_slots
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_records" on public.glucose_records
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- 新用户首次注册后，自动初始化一套默认测量计划
-- 通过触发器实现：auth.users 插入新行时，给该用户灌入默认 slots
-- ============================================================
create or replace function public.init_default_slots()
returns trigger as $$
begin
  insert into public.glucose_slots (user_id, slot_key, label, kind, low, high, daily, sort_order) values
    (new.id, 'fasting',    '空腹',     'fasting', 4.4, 7.0,  true,  0),
    (new.id, 'pre_lunch',  '午餐前',   'fasting', 4.4, 7.0,  true,  1),
    (new.id, 'lunch_1h',   '午餐后1h', 'post',    4.4, 11.1, false, 2),
    (new.id, 'lunch_2h',   '午餐后2h', 'post',    4.4, 10.0, true,  3),
    (new.id, 'lunch_3h',   '午餐后3h', 'post',    4.4, 8.0,  false, 4),
    (new.id, 'pre_dinner', '晚餐前',   'fasting', 4.4, 7.0,  true,  5),
    (new.id, 'dinner_1h',  '晚餐后1h', 'post',    4.4, 11.1, false, 6),
    (new.id, 'dinner_2h',  '晚餐后2h', 'post',    4.4, 10.0, true,  7),
    (new.id, 'dinner_3h',  '晚餐后3h', 'post',    4.4, 8.0,  false, 8),
    (new.id, 'bedtime',    '睡前',     'fasting', 4.4, 7.0,  false, 9),
    (new.id, 'random',     '随机',     'other',   4.4, 10.0, false, 10);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.init_default_slots();
