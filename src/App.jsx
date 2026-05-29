import { useState, useEffect, useMemo, useCallback } from 'react'
import ReactECharts from 'echarts-for-react'
import { supabase, supabaseReady } from './supabase'
import Auth from './Auth'
import * as db from './data'

const FALLBACK = { fasting: { low: 4.4, high: 7.0 }, post: { low: 4.4, high: 10.0 }, other: { low: 4.4, high: 10.0 } }

function slotOf(rec, slots) { return slots.find(s => s.slot_key === rec.slot_key) || null }

function statusOf(rec, slots) {
  const slot = slotOf(rec, slots)
  let low, high
  if (slot) { low = slot.low; high = slot.high }
  else { const f = FALLBACK[rec.kind || 'other']; low = f.low; high = f.high }
  if (rec.value < low) return 'low'
  if (rec.value > high) return 'high'
  return 'normal'
}

const STATUS_COLOR = { normal: '#0f6e56', high: '#a32d2d', low: '#185fa5' }
const STATUS_BG = { normal: 'var(--green-soft)', high: 'var(--red-soft)', low: 'var(--blue-soft)' }
const STATUS_TXT = { normal: 'var(--green-deep)', high: 'var(--red)', low: 'var(--blue)' }
const STATUS_LABEL = { normal: '达标', high: '偏高', low: '偏低' }
const NOTE_TAGS = ['米饭', '面食', '水果', '奶制品', '外食', '运动', '用药', '不适']

function nowLocal() {
  const d = new Date(); const off = d.getTimezoneOffset()
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16)
}
function localToISO(local) { return new Date(local).toISOString() }
function fmtDay(ts) {
  const d = new Date(ts); const today = new Date(); today.setHours(0,0,0,0)
  const that = new Date(d); that.setHours(0,0,0,0)
  const diff = Math.round((today - that) / 86400000)
  if (diff === 0) return '今天'; if (diff === 1) return '昨天'
  return `${d.getMonth()+1}月${d.getDate()}日`
}
function fmtTime(ts) { const d = new Date(ts); return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}` }
function isToday(ts) { const d = new Date(ts), t = new Date(); return d.getFullYear()===t.getFullYear()&&d.getMonth()===t.getMonth()&&d.getDate()===t.getDate() }
function addDays(ts, days) { return ts + days * 86400000 }
function avgOf(records) { return records.reduce((sum, r) => sum + Number(r.value), 0) / records.length }

export default function App() {
  const [session, setSession] = useState(() => supabaseReady ? undefined : null) // undefined=加载中, null=未登录
  const [tab, setTab] = useState('record')
  const [records, setRecords] = useState([])
  const [slots, setSlots] = useState([])        // 未隐藏的计划（记录页用）
  const [allSlots, setAllSlots] = useState([])  // 含已隐藏（设置页用、状态判断用）
  const [giFoods, setGiFoods] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  // 监听登录态
  useEffect(() => {
    if (!supabaseReady) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s ?? null))
    return () => sub.subscription.unsubscribe()
  }, [])

  const reload = useCallback(async () => {
    if (!session) return
    setLoading(true)
    setErrorMsg('')
    try {
      const [recs, active, all] = await Promise.all([
        db.fetchRecords(), db.fetchSlots(false), db.fetchSlots(true),
      ])
      setRecords(recs); setSlots(active); setAllSlots(all)
      db.fetchGiFoods().then(setGiFoods).catch((e) => {
        console.warn('GI food library is not ready', e)
        setGiFoods([])
      })
    } catch (e) {
      console.error(e)
      setErrorMsg(e.message || '同步失败，请稍后重试')
    }
    finally { setLoading(false) }
  }, [session])

  useEffect(() => {
    if (!session) return undefined
    const timer = window.setTimeout(() => { reload() }, 0)
    return () => window.clearTimeout(timer)
  }, [session, reload])

  if (session === undefined) return <Splash text="加载中…" />
  if (!supabaseReady) return <ConfigHint />
  if (!session) return <Auth />

  const userId = session.user.id
  const displayName = session.user.user_metadata?.display_name || session.user.email?.split('@')[0] || '用户'

  async function handleAdd(rec) {
    await db.addRecord({ ...rec, measured_at: localToISO(rec.time) }, userId)
    reload()
  }
  async function handleDel(id) { await db.deleteRecord(id); reload() }

  return (
    <>
      <header className="app-header">
        <div><h1>糖记</h1></div>
        <span className="sub">{displayName}</span>
      </header>

      {errorMsg && <div className="screen"><div className="notice error">{errorMsg}</div></div>}

      {loading ? <div className="screen"><div className="empty">同步中…</div></div> : <>
        {tab === 'record' && <RecordScreen onAdd={handleAdd} records={records} slots={slots} allSlots={allSlots} />}
        {tab === 'trend' && <TrendScreen records={records} slots={allSlots} />}
        {tab === 'food' && <FoodScreen foods={giFoods} />}
        {tab === 'log' && <LogScreen records={records} slots={allSlots} onDel={handleDel} />}
        {tab === 'settings' && <SettingsScreen slots={allSlots} userId={userId} records={records} onChange={reload} displayName={displayName} />}
      </>}

      <nav className="tabbar">
        <Tab id="record" tab={tab} setTab={setTab} label="记录" icon={IconPlus} />
        <Tab id="trend" tab={tab} setTab={setTab} label="趋势" icon={IconChart} />
        <Tab id="food" tab={tab} setTab={setTab} label="饮食" icon={IconFood} />
        <Tab id="log" tab={tab} setTab={setTab} label="明细" icon={IconList} />
        <Tab id="settings" tab={tab} setTab={setTab} label="设置" icon={IconGear} />
      </nav>
    </>
  )
}

function Splash({ text }) {
  return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--ink-faint)' }}>{text}</div>
}
function ConfigHint() {
  return (
    <div className="screen" style={{ paddingTop:60 }}>
      <div className="card">
        <h2>需要先配置 Supabase</h2>
        <p style={{ fontSize:14, color:'var(--ink-soft)', lineHeight:1.7 }}>
          根目录下还没有有效的 .env 配置。请按 README 里的步骤创建 Supabase 项目，
          把 URL 和 anon key 填入 .env 文件，然后重启 <code>npm run dev</code>。
        </p>
      </div>
    </div>
  )
}

function Tab({ id, tab, setTab, label, icon: Icon }) {
  return <button className={tab === id ? 'on' : ''} onClick={() => setTab(id)}><Icon className="ico" on={tab === id} />{label}</button>
}

function todayProgress(records, slots) {
  const daily = slots.filter(s => s.daily && !s.archived)
  const doneKeys = new Set(records.filter(r => isToday(r.measured_at)).map(r => r.slot_key))
  return { total: daily.length, done: daily.filter(s => doneKeys.has(s.slot_key)), pending: daily.filter(s => !doneKeys.has(s.slot_key)) }
}

function buildWeeklySummary(records, slots, nowTs) {
  const weekStart = addDays(nowTs, -7)
  const prevStart = addDays(nowTs, -14)
  const week = records.filter(r => new Date(r.measured_at).getTime() > weekStart)
  const prev = records.filter(r => {
    const ts = new Date(r.measured_at).getTime()
    return ts > prevStart && ts <= weekStart
  })

  if (week.length === 0) {
    return {
      title: '本周小结',
      lines: ['这周还没有记录。先保持轻量记录，等有几次数据后再看趋势会更有参考价值。'],
    }
  }

  const normal = week.filter(r => statusOf(r, slots) === 'normal').length
  const high = week.filter(r => statusOf(r, slots) === 'high')
  const low = week.filter(r => statusOf(r, slots) === 'low')
  const rate = Math.round(normal / week.length * 100)
  const avg = avgOf(week)
  const lines = [`本周记录 ${week.length} 次，达标率 ${rate}%，平均血糖 ${avg.toFixed(1)} mmol/L。`]

  if (prev.length >= 3) {
    const prevAvg = avgOf(prev)
    const diff = avg - prevAvg
    if (Math.abs(diff) < 0.3) lines.push('和上周相比整体变化不大，可以继续保持现在的记录节奏。')
    else if (diff > 0) lines.push(`本周平均值比上周高约 ${diff.toFixed(1)} mmol/L，适合继续观察餐后记录。`)
    else lines.push(`本周平均值比上周低约 ${Math.abs(diff).toFixed(1)} mmol/L，整体趋势更平稳。`)
  } else {
    lines.push('上周可对比数据还不多，先把本周作为后续观察基线。')
  }

  if (high.length > 0) {
    const bySlot = high.reduce((acc, rec) => {
      acc[rec.slot_key] = (acc[rec.slot_key] || 0) + 1
      return acc
    }, {})
    const [slotKey, count] = Object.entries(bySlot).sort((a, b) => b[1] - a[1])[0]
    const label = slotOf({ slot_key: slotKey }, slots)?.label || slotKey
    lines.push(`${label} 本周偏高 ${count} 次，可以在备注里多留意当餐主食、外食或运动情况。`)
  } else {
    lines.push('本周没有偏高记录，后续继续关注每日必测点是否完整。')
  }

  if (low.length > 0) {
    lines.push(`本周有 ${low.length} 次偏低记录，若伴随不适，优先按医嘱处理并记录当时状态。`)
  }

  return { title: '本周小结', lines }
}

function RecordScreen({ onAdd, records, slots, allSlots }) {
  const [value, setValue] = useState('')
  const [slotKey, setSlotKey] = useState(slots[0]?.slot_key || '')
  const [time, setTime] = useState(nowLocal())
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const selectedSlotKey = slotKey || slots[0]?.slot_key || ''
  const prog = useMemo(() => todayProgress(records, allSlots), [records, allSlots])

  function addNoteTag(tag) {
    setNote(current => {
      const parts = current.split(/[，,\s]+/).filter(Boolean)
      if (parts.includes(tag)) return current
      return current ? `${current}，${tag}` : tag
    })
  }

  async function submit() {
    const v = parseFloat(value)
    setErrorMsg('')
    if (!v || v <= 0) { setErrorMsg('请输入有效的血糖值'); return }
    if (!selectedSlotKey) { setErrorMsg('请先在设置里添加一个测量时间点'); return }
    setSaving(true)
    try {
      await onAdd({ slot_key: selectedSlotKey, value: v, time, note: note.trim() })
      setValue(''); setNote(''); setTime(nowLocal())
    } catch (e) {
      setErrorMsg(e.message || '保存失败，请稍后重试')
    } finally { setSaving(false) }
  }

  return (
    <div className="screen">
      {prog.total > 0 && (
        <div className="card" style={{ padding:'15px 18px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom:10 }}>
            <span style={{ fontSize:14, fontWeight:500 }}>今日待测</span>
            <span style={{ fontSize:13, color: prog.pending.length ? 'var(--amber)' : 'var(--green)' }}>{prog.done.length}/{prog.total} 已完成</span>
          </div>
          <div style={{ display:'flex', height:7, borderRadius:5, overflow:'hidden', background:'var(--line-soft)', marginBottom: prog.pending.length?12:0 }}>
            <div style={{ width:`${prog.total?prog.done.length/prog.total*100:0}%`, background:'var(--green)' }} />
          </div>
          {prog.pending.length > 0 && (
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              {prog.pending.map(p => (
                <button key={p.slot_key} onClick={() => setSlotKey(p.slot_key)}
                  style={{ fontSize:12, padding:'5px 11px', borderRadius:9, border:'0.5px solid var(--amber)', background:'var(--amber-soft)', color:'var(--amber)', cursor:'pointer', fontFamily:'inherit' }}>
                  {p.label} 待测
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="card">
        <h2>记录血糖</h2>
        <label className="field">
          <span className="lbl">血糖值 (mmol/L)</span>
          <input className="glucose-input" type="number" inputMode="decimal" step="0.1" placeholder="0.0" value={value} onChange={e => setValue(e.target.value)} />
        </label>
        <label className="field">
          <span className="lbl">时段</span>
          <div className="seg">
            {slots.map(s => <button key={s.slot_key} className={selectedSlotKey === s.slot_key ? 'on' : ''} onClick={() => setSlotKey(s.slot_key)}>{s.label}</button>)}
          </div>
        </label>
        <label className="field">
          <span className="lbl">时间</span>
          <input type="datetime-local" value={time} onChange={e => setTime(e.target.value)} />
        </label>
        <label className="field">
          <span className="lbl">备注（饮食、用药、感受…）</span>
          <textarea placeholder="可选" value={note} onChange={e => setNote(e.target.value)} />
        </label>
        <div className="quick-tags" aria-label="常用备注标签">
          {NOTE_TAGS.map(tag => <button key={tag} type="button" onClick={() => addNoteTag(tag)}>{tag}</button>)}
        </div>
        {errorMsg && <div className="notice error">{errorMsg}</div>}
        <button className="btn-primary" onClick={submit} disabled={saving}>{saving?'保存中…':'保存记录'}</button>
      </div>

      {records.length > 0 && (<>
        <div className="day-group-label">最近记录</div>
        {[...records].slice(-3).reverse().map(r => <LogRow key={r.id} rec={r} slots={allSlots} />)}
      </>)}
    </div>
  )
}

function TrendScreen({ records, slots }) {
  const [statsNow] = useState(() => Date.now())
  const stats = useMemo(() => {
    if (records.length === 0) return null
    const week = records.filter(r => new Date(r.measured_at) > statsNow - 7*86400000)
    const pool = week.length ? week : records
    const avg = pool.reduce((a,b) => a+b.value, 0) / pool.length
    const normal = pool.filter(r => statusOf(r, slots) === 'normal').length
    const high = pool.filter(r => statusOf(r, slots) === 'high').length
    const low = pool.filter(r => statusOf(r, slots) === 'low').length
    return { avg, rate: normal/pool.length*100, count: pool.length, high, low, normal }
  }, [records, slots, statsNow])

  const weeklySummary = useMemo(() => buildWeeklySummary(records, slots, statsNow), [records, slots, statsNow])

  const lineOption = useMemo(() => {
    const recent = records.slice(-30)
    return {
      grid: { left: 36, right: 16, top: 20, bottom: 28 },
      xAxis: { type: 'category', data: recent.map(r => fmtTime(r.measured_at)), axisLine: { lineStyle: { color: '#ccc' } }, axisLabel: { fontSize: 10, color: '#888780' } },
      yAxis: { type: 'value', min: 2, max: 16, splitLine: { lineStyle: { color: 'rgba(0,0,0,0.05)' } }, axisLabel: { fontSize: 10, color: '#888780' } },
      series: [{ type: 'line', smooth: true, symbolSize: 7,
        data: recent.map(r => ({ value: r.value, itemStyle: { color: STATUS_COLOR[statusOf(r, slots)] } })),
        lineStyle: { width: 2, color: '#0f6e56' } }],
      tooltip: { trigger: 'axis', valueFormatter: v => v + ' mmol/L' },
    }
  }, [records, slots])

  if (!stats) return <div className="screen"><div className="empty">还没有数据<br/>先去记录几次血糖吧</div></div>
  return (
    <div className="screen">
      <div className="stat-row">
        <div className="stat"><div className="v">{stats.rate.toFixed(0)}<small>%</small></div><div className="k">达标率（近{stats.count > 7 ? '7天' : '全部'}）</div></div>
        <div className="stat"><div className="v">{stats.avg.toFixed(1)}<small> mmol/L</small></div><div className="k">平均血糖</div></div>
      </div>
      <WeeklySummary summary={weeklySummary} />
      <div className="card"><h2>血糖趋势（近30次）</h2><ReactECharts option={lineOption} style={{ height: 240 }} /></div>
      <div className="card"><h2>分布</h2><DistBar normal={stats.normal} high={stats.high} low={stats.low} total={stats.count} /></div>
    </div>
  )
}

function WeeklySummary({ summary }) {
  return (
    <div className="card weekly-summary">
      <h2>{summary.title}</h2>
      {summary.lines.map(line => <p key={line}>{line}</p>)}
    </div>
  )
}

function DistBar({ normal, high, low, total }) {
  const seg = (n, color, label) => {
    if (n === 0) return null
    const pct = total ? (n/total*100) : 0
    return (
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
        <div style={{ width:9, height:9, borderRadius:'50%', background:color }} />
        <span style={{ fontSize:13, color:'var(--ink-soft)', flex:1 }}>{label}</span>
        <span style={{ fontSize:13, fontWeight:600 }}>{n} 次</span>
        <span style={{ fontSize:12, color:'var(--ink-faint)', minWidth:36, textAlign:'right' }}>{pct.toFixed(0)}%</span>
      </div>
    )
  }
  return (
    <div>
      <div style={{ display:'flex', height:10, borderRadius:6, overflow:'hidden', marginBottom:16, background:'var(--line-soft)' }}>
        <div style={{ width:`${total?normal/total*100:0}%`, background:'#0f6e56' }} />
        <div style={{ width:`${total?high/total*100:0}%`, background:'#a32d2d' }} />
        <div style={{ width:`${total?low/total*100:0}%`, background:'#185fa5' }} />
      </div>
      {seg(normal, '#0f6e56', '达标')}{seg(high, '#a32d2d', '偏高')}{seg(low, '#185fa5', '偏低')}
    </div>
  )
}

function normalizeFoodText(text) {
  return text.trim().toLowerCase().replace(/\s+/g, ' ')
}

function giLevelText(gi) {
  if (gi == null) return { text: '未知', cls: '' }
  if (gi <= 55) return { text: '低 GI', cls: 'low' }
  if (gi <= 69) return { text: '中 GI', cls: 'medium' }
  return { text: '高 GI', cls: 'high' }
}

function estimateGL(food, grams) {
  const g = parseFloat(grams)
  if (!g || g <= 0 || food.gi == null || food.carbs_per_100g == null) return null
  const carbs = Number(food.carbs_per_100g) * g / 100
  return { carbs, gl: Number(food.gi) * carbs / 100 }
}

function FoodScreen({ foods }) {
  const [query, setQuery] = useState('')
  const [grams, setGrams] = useState('100')
  const q = normalizeFoodText(query)

  const matches = useMemo(() => {
    if (!q) return foods.slice(0, 8)
    return foods
      .map(food => {
        const aliases = (food.food_aliases || []).map(a => a.alias).join(' ')
        const haystack = normalizeFoodText(`${food.name_zh || ''} ${food.name_en || ''} ${food.canonical_name || ''} ${aliases}`)
        const directNames = [food.name_zh, food.name_en, food.canonical_name, ...(food.food_aliases || []).map(a => a.alias)]
          .filter(Boolean)
          .map(normalizeFoodText)
        const exact = directNames.includes(q)
        const prefix = directNames.some(name => name.startsWith(q))
        const score = exact ? 0 : prefix ? 1 : haystack.includes(q) ? 2 : 9
        return { food, score }
      })
      .filter(item => item.score < 9)
      .sort((a, b) => a.score - b.score || String(a.food.name_zh || a.food.name_en).localeCompare(String(b.food.name_zh || b.food.name_en), 'zh-CN'))
      .slice(0, 8)
      .map(item => item.food)
  }, [foods, q])

  return (
    <div className="screen">
      <div className="card">
        <h2>GI 食品查询</h2>
        <label className="field">
          <span className="lbl">食品名称</span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="如：米饭、苹果、牛奶" />
        </label>
        <label className="field">
          <span className="lbl">估算份量（克）</span>
          <input type="number" inputMode="decimal" min="1" step="1" value={grams} onChange={e => setGrams(e.target.value)} />
        </label>
        <p className="hint">GL = GI × 估算碳水克数 / 100。份量、烹饪方式和搭配会改变实际血糖反应。</p>
      </div>

      {foods.length === 0 ? (
        <div className="empty">GI 食品库还没有导入<br/>请先在 Supabase 运行食品库 schema 和 seed SQL</div>
      ) : matches.length === 0 ? (
        <div className="empty">本地表暂未收录<br/>后续可交给 Dify 追问和辅助匹配</div>
      ) : matches.map(food => <FoodResult key={food.id || food.canonical_name} food={food} grams={grams} />)}
    </div>
  )
}

function FoodResult({ food, grams }) {
  const gi = food.gi == null ? null : Number(food.gi)
  const level = giLevelText(gi)
  const estimate = estimateGL(food, grams)
  return (
    <div className="food-result">
      <div className="food-main">
        <div>
          <div className="food-name">{food.name_zh || food.name_en || food.canonical_name}</div>
          <div className="food-sub">{food.name_en || food.canonical_name}</div>
        </div>
        <span className={`gi-badge ${level.cls}`}>{level.text}</span>
      </div>
      <div className="food-metrics">
        <div><span>GI</span><strong>{gi ?? '未知'}</strong></div>
        <div><span>碳水/100g</span><strong>{food.carbs_per_100g ?? '未知'}</strong></div>
        <div><span>估算 GL</span><strong>{estimate ? estimate.gl.toFixed(1) : '输入份量'}</strong></div>
      </div>
      {estimate && <div className="food-note">约 {estimate.carbs.toFixed(1)}g 碳水；建议结合餐后血糖反馈校正个人反应。</div>}
    </div>
  )
}

function LogScreen({ records, slots, onDel }) {
  const grouped = useMemo(() => {
    const sorted = [...records].sort((a,b) => new Date(b.measured_at) - new Date(a.measured_at))
    const groups = {}; sorted.forEach(r => { const k = fmtDay(r.measured_at); (groups[k] = groups[k] || []).push(r) })
    return groups
  }, [records])
  if (records.length === 0) return <div className="screen"><div className="empty">还没有记录</div></div>
  return (
    <div className="screen">
      {Object.entries(grouped).map(([day, recs]) => (
        <div key={day}><div className="day-group-label">{day}</div>{recs.map(r => <LogRow key={r.id} rec={r} slots={slots} onDel={onDel} />)}</div>
      ))}
    </div>
  )
}

function LogRow({ rec, slots, onDel }) {
  const st = statusOf(rec, slots)
  const slot = slotOf(rec, slots)
  const label = slot?.label || rec.slot_key
  return (
    <div className="log-item">
      <div className="log-dot" style={{ background: STATUS_COLOR[st] }} />
      <div className="log-val">{Number(rec.value).toFixed(1)}</div>
      <div className="log-meta">
        <div className="t1">{label} · {fmtTime(rec.measured_at)}{slot?.archived ? ' · 已停用' : ''}</div>
        {rec.note && <div className="t2">{rec.note}</div>}
      </div>
      <span className="log-tag" style={{ background: STATUS_BG[st], color: STATUS_TXT[st] }}>{STATUS_LABEL[st]}</span>
      {onDel && <button onClick={() => onDel(rec.id)} style={{ border:'none', background:'none', color:'var(--ink-faint)', fontSize:20, cursor:'pointer', padding:'0 2px' }}>×</button>}
    </div>
  )
}

function SettingsScreen({ slots, userId, records, onChange, displayName }) {
  const [adding, setAdding] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  const [newKind, setNewKind] = useState('post')
  const [busy, setBusy] = useState(false)

  const active = slots.filter(s => !s.archived)
  const archived = slots.filter(s => s.archived)

  async function upd(id, key, val) {
    setBusy(true)
    try {
      const patch = { [key]: key==='label' ? val : key==='daily' ? val : parseFloat(val)||0 }
      await db.updateSlot(id, patch); await onChange()
    } finally { setBusy(false) }
  }
  async function doArchive(id) { setBusy(true); try { await db.archiveSlot(id); await onChange() } finally { setBusy(false) } }
  async function doRestore(id) { setBusy(true); try { await db.restoreSlot(id); await onChange() } finally { setBusy(false) } }
  async function doAdd() {
    const label = newLabel.trim(); if (!label) return
    setBusy(true)
    try {
      const f = FALLBACK[newKind]
      await db.addSlot({ label, kind: newKind, low: f.low, high: f.high }, userId, slots.length)
      await onChange(); setNewLabel(''); setAdding(false)
    } finally { setBusy(false) }
  }
  async function signOut() { await supabase.auth.signOut() }

  function exportCSV() {
    const keyToLabel = Object.fromEntries(slots.map(s => [s.slot_key, s.label]))
    const header = '时间,时段,血糖(mmol/L),备注\n'
    const rows = [...records].sort((a,b)=>new Date(a.measured_at)-new Date(b.measured_at))
      .map(r => `${r.measured_at},${keyToLabel[r.slot_key]||r.slot_key},${r.value},"${(r.note||'').replace(/"/g,'""')}"`).join('\n')
    const blob = new Blob(['\ufeff'+header+rows], { type:'text/csv;charset=utf-8' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `血糖记录_${new Date().toISOString().slice(0,10)}.csv`; a.click()
  }

  return (
    <div className="screen">
      <div className="card">
        <h2 style={{ marginBottom:6 }}>测量计划</h2>
        <p style={{ fontSize:12, color:'var(--ink-faint)', margin:'0 0 14px', lineHeight:1.6 }}>
          勾选「每日」的时间点会进入首页今日待测清单。各时间点的达标区间可按医嘱单独调整。
          停用的时间点只是隐藏，历史数据不受影响，随时可恢复。
        </p>

        {active.map(s => (
          <div key={s.id} style={{ borderTop:'0.5px solid var(--line)', padding:'13px 0' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
              <input defaultValue={s.label} onBlur={e=>e.target.value!==s.label && upd(s.id,'label',e.target.value)} style={{ flex:1, height:38, fontSize:14, fontWeight:500 }} />
              <button onClick={()=>doArchive(s.id)} title="停用" style={{ border:'none', background:'none', color:'var(--ink-faint)', fontSize:20, cursor:'pointer' }}>×</button>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ fontSize:12, color:'var(--ink-soft)' }}>目标</span>
              <input type="number" step="0.1" defaultValue={s.low} onBlur={e=>parseFloat(e.target.value)!==s.low && upd(s.id,'low',e.target.value)} style={{ width:66, height:38, fontSize:14, textAlign:'center' }} />
              <span style={{ color:'var(--ink-faint)' }}>–</span>
              <input type="number" step="0.1" defaultValue={s.high} onBlur={e=>parseFloat(e.target.value)!==s.high && upd(s.id,'high',e.target.value)} style={{ width:66, height:38, fontSize:14, textAlign:'center' }} />
              <span style={{ fontSize:12, color:'var(--ink-faint)' }}>mmol/L</span>
              <label style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:6, fontSize:13, color:'var(--ink-soft)', cursor:'pointer' }}>
                <input type="checkbox" checked={s.daily} onChange={e=>upd(s.id,'daily',e.target.checked)} style={{ accentColor:'#0f6e56' }} />每日
              </label>
            </div>
          </div>
        ))}

        {adding ? (
          <div style={{ borderTop:'0.5px solid var(--line)', paddingTop:13, marginTop:4 }}>
            <input placeholder="时间点名称，如「早餐后2h」" value={newLabel} onChange={e=>setNewLabel(e.target.value)} style={{ marginBottom:10 }} />
            <select value={newKind} onChange={e=>setNewKind(e.target.value)} style={{ marginBottom:12 }}>
              <option value="fasting">空腹/餐前类</option><option value="post">餐后类</option><option value="other">其他</option>
            </select>
            <div style={{ display:'flex', gap:8 }}>
              <button className="btn-primary" style={{ height:44 }} onClick={doAdd} disabled={busy}>添加</button>
              <button className="btn-ghost" style={{ flex:'0 0 90px' }} onClick={()=>{setAdding(false);setNewLabel('')}}>取消</button>
            </div>
          </div>
        ) : <button className="btn-ghost" style={{ marginTop:10 }} onClick={()=>setAdding(true)}>＋ 添加时间点</button>}
      </div>

      {archived.length > 0 && (
        <div className="card">
          <h2>已停用的时间点</h2>
          {archived.map(s => (
            <div key={s.id} style={{ display:'flex', alignItems:'center', gap:10, borderTop:'0.5px solid var(--line)', padding:'12px 0' }}>
              <span style={{ flex:1, fontSize:14, color:'var(--ink-faint)' }}>{s.label}</span>
              <button className="btn-ghost" style={{ width:'auto', height:34, padding:'0 14px', fontSize:13 }} onClick={()=>doRestore(s.id)}>恢复</button>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h2>数据导出</h2>
        <button className="btn-ghost" onClick={exportCSV}>导出 CSV（给医生看）</button>
      </div>

      <div className="card">
        <h2>账号</h2>
        <p style={{ fontSize:13, color:'var(--ink-soft)', margin:'0 0 12px' }}>当前登录：{displayName}</p>
        <button className="btn-ghost" onClick={signOut}>退出登录</button>
      </div>
    </div>
  )
}

function IconPlus({ className, on }) { return <svg className={className} viewBox="0 0 24 24" fill="none" stroke={on?'#0f6e56':'#888780'} strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg> }
function IconChart({ className, on }) { return <svg className={className} viewBox="0 0 24 24" fill="none" stroke={on?'#0f6e56':'#888780'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="M7 14l4-4 3 3 5-6"/></svg> }
function IconFood({ className, on }) { return <svg className={className} viewBox="0 0 24 24" fill="none" stroke={on?'#0f6e56':'#888780'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 2v8"/><path d="M11 2v8"/><path d="M7 6h4"/><path d="M9 10v12"/><path d="M17 2v20"/><path d="M15 2h4v7a2 2 0 0 1-2 2h0"/></svg> }
function IconList({ className, on }) { return <svg className={className} viewBox="0 0 24 24" fill="none" stroke={on?'#0f6e56':'#888780'} strokeWidth="2" strokeLinecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg> }
function IconGear({ className, on }) { return <svg className={className} viewBox="0 0 24 24" fill="none" stroke={on?'#0f6e56':'#888780'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg> }
