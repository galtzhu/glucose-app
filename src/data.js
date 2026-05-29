import { supabase } from './supabase'

// ===== 测量计划 (slots) =====

// 取当前用户的计划。includeArchived=false 时只返回未隐藏的（用于记录页/今日待测）
export async function fetchSlots(includeArchived = false) {
  let q = supabase.from('glucose_slots').select('*').order('sort_order')
  if (!includeArchived) q = q.eq('archived', false)
  const { data, error } = await q
  if (error) throw error
  return data
}

// 改某个计划项的字段（改名、改目标、改每日、排序）
export async function updateSlot(id, patch) {
  const { error } = await supabase.from('glucose_slots').update(patch).eq('id', id)
  if (error) throw error
}

// 软删除：不真删，只置 archived=true。历史记录仍能按 slot_key 关联上
export async function archiveSlot(id) {
  const { error } = await supabase.from('glucose_slots').update({ archived: true, daily: false }).eq('id', id)
  if (error) throw error
}

// 恢复一个被隐藏的计划项（复用同一 slot_key，数据自动重新连贯）
export async function restoreSlot(id) {
  const { error } = await supabase.from('glucose_slots').update({ archived: false }).eq('id', id)
  if (error) throw error
}

// 新增自定义计划项。slot_key 用 custom_ 前缀 + 时间戳，保证全局稳定唯一
export async function addSlot({ label, kind, low, high }, userId, sortOrder) {
  const slot_key = 'custom_' + Date.now()
  const { error } = await supabase.from('glucose_slots').insert({
    user_id: userId, slot_key, label, kind,
    low, high, daily: false, sort_order: sortOrder, archived: false,
  })
  if (error) throw error
  return slot_key
}

// ===== 血糖记录 (records) =====

export async function fetchRecords() {
  const { data, error } = await supabase
    .from('glucose_records').select('*').order('measured_at', { ascending: true })
  if (error) throw error
  return data
}

export async function addRecord({ slot_key, value, measured_at, note }, userId) {
  const { data, error } = await supabase.from('glucose_records').insert({
    user_id: userId, slot_key, value, measured_at, note: note || '',
  }).select().single()
  if (error) throw error
  return data
}

export async function deleteRecord(id) {
  const { error } = await supabase.from('glucose_records').delete().eq('id', id)
  if (error) throw error
}

// ===== GI 食品库 =====

export async function fetchGiFoods() {
  const { data, error } = await supabase
    .from('food_gi_items')
    .select('*, food_aliases(alias, lang)')
    .order('name_zh', { ascending: true })
  if (error) throw error
  return data
}
