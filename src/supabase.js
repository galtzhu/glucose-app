import { createClient } from '@supabase/supabase-js'

// 这两个值从 Supabase 项目设置里拿，填到根目录 .env 文件中
// VITE_SUPABASE_URL=https://xxxx.supabase.co
// VITE_SUPABASE_ANON_KEY=eyJhbGci...
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseReady = Boolean(url && anonKey)

// session 默认持久化在 localStorage：登录一次后，下次打开自动保持登录
export const supabase = supabaseReady
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null
