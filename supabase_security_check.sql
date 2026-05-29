-- ============================================================
-- 糖记 · Supabase 隔离自检
-- 在 Supabase SQL Editor 里运行，用来确认 RLS 与策略是否存在。
-- 这不是迁移脚本，不会修改数据。
-- ============================================================

-- 1. 两张用户私有表必须启用 RLS。
select
  schemaname,
  tablename,
  rowsecurity as rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename in ('glucose_slots', 'glucose_records', 'meal_records', 'meal_items');

-- 2. 用户私有表必须有基于 auth.uid() = user_id 的策略。
select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('glucose_slots', 'glucose_records', 'meal_records', 'meal_items')
order by tablename, policyname;

-- 3. 前端只能使用 anon public key。不要把 service_role key 放进 .env 或 Vercel。
-- service_role key 会绕过 RLS，只能放在后端服务或 Dify 的安全服务端节点里。
