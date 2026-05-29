import { useState } from 'react'
import { supabase } from './supabase'

export default function Auth() {
  const [mode, setMode] = useState('login') // login | signup
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  async function submit() {
    setMsg('')
    if (!email || !pw) { setMsg('请输入邮箱和密码'); return }
    setBusy(true)
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email, password: pw,
          options: { data: { display_name: name || email.split('@')[0] } },
        })
        if (error) throw error
        setMsg('注册成功！如果开启了邮箱验证，请查收邮件后再登录。')
        setMode('login')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
        if (error) throw error
        // 登录成功后 App 会自动检测到 session 并进入主界面
      }
    } catch (e) {
      setMsg(translateErr(e.message))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', justifyContent:'center', padding:'0 28px', maxWidth:480, margin:'0 auto' }}>
      <div style={{ textAlign:'center', marginBottom:36 }}>
        <div style={{ width:64, height:64, borderRadius:18, background:'var(--green)', margin:'0 auto 16px', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.5C8 7 5.5 10 5.5 14a6.5 6.5 0 0013 0c0-4-2.5-7-6.5-11.5z"/></svg>
        </div>
        <h1 style={{ fontSize:24, fontWeight:600, margin:'0 0 6px' }}>糖记</h1>
        <p style={{ fontSize:14, color:'var(--ink-faint)', margin:0 }}>记录血糖 · 多设备同步</p>
      </div>

      <div className="card">
        <h2>{mode === 'login' ? '登录' : '注册新账号'}</h2>
        {mode === 'signup' && (
          <label className="field">
            <span className="lbl">称呼（可选）</span>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="你的名字" />
          </label>
        )}
        <label className="field">
          <span className="lbl">邮箱</span>
          <input type="email" inputMode="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" />
        </label>
        <label className="field">
          <span className="lbl">密码</span>
          <input type="password" autoComplete={mode==='login'?'current-password':'new-password'} value={pw} onChange={e=>setPw(e.target.value)} placeholder="至少 6 位" />
        </label>
        {msg && <p style={{ fontSize:13, color: msg.includes('成功')?'var(--green)':'var(--red)', margin:'0 0 14px', lineHeight:1.5 }}>{msg}</p>}
        <button className="btn-primary" onClick={submit} disabled={busy}>
          {busy ? '请稍候…' : (mode==='login'?'登录':'注册')}
        </button>
      </div>

      <button onClick={()=>{setMode(mode==='login'?'signup':'login'); setMsg('')}}
        style={{ border:'none', background:'none', color:'var(--ink-soft)', fontSize:14, cursor:'pointer', padding:12, fontFamily:'inherit' }}>
        {mode === 'login' ? '还没有账号？点此注册' : '已有账号？返回登录'}
      </button>
    </div>
  )
}

function translateErr(m) {
  if (/Invalid login/i.test(m)) return '邮箱或密码错误'
  if (/already registered/i.test(m)) return '该邮箱已注册，请直接登录'
  if (/at least 6/i.test(m)) return '密码至少需要 6 位'
  if (/Email not confirmed/i.test(m)) return '邮箱尚未验证，请查收验证邮件'
  return m
}
