# 糖记 · 血糖管理 PWA（Supabase 云同步版）

本地优先 → 现已升级为真账号登录 + 云端多设备同步。

## 功能
- 邮箱+密码注册/登录，登录一次后自动保持登录（换用户才需重新登录）
- 数据存 Supabase 云端，多设备同步，哪儿都能用
- 血糖记录：数值 + 可配置时间点 + 时间 + 备注
- 可配置测量计划：自定义时间点、各自独立达标区间（按医嘱改）、标记每日必测
- 稳定ID + 软删除：删除时间点只是「停用」，历史数据永不断裂，随时可恢复
- 今日待测清单：进 app 即提示今天还有哪些没测
- 趋势图、达标率、平均血糖、达标/偏高/偏低分布
- CSV 导出（给医生）
- PWA：可添加到主屏幕全屏运行

## ⚠️ 必须先做：创建并配置 Supabase（约 5 分钟）

> 这一步需要你自己在浏览器操作，因为涉及创建账号。

### 1. 创建项目
- 打开 https://supabase.com 注册并新建一个 project（免费档够用）
- 记下数据库密码（自己设的）

### 2. 建表
- 进项目 → 左侧 **SQL Editor** → New query
- 把本仓库根目录的 `supabase_schema.sql` 整个内容粘进去 → 点 **Run**
- 看到成功即建好了两张表 + 行级安全 + 新用户自动初始化默认计划

### 3. 拿密钥填进 .env
- 项目 → **Project Settings → API**，复制两个值：
  - `Project URL`
  - `anon public` key
- 在本项目根目录把 `.env.example` 复制成 `.env`，填进去：
  ```
  VITE_SUPABASE_URL=https://你的项目.supabase.co
  VITE_SUPABASE_ANON_KEY=你的anon密钥
  ```
  只能填写 `anon public` key，不能把 `service_role` key 放进 `.env`、前端代码或 Vercel 环境变量。
  `service_role` 会绕过 RLS，只能放在可信后端或 Dify 的服务端安全节点里。

### 4.（可选）关掉邮箱验证，方便自己用
- 项目 → **Authentication → Providers → Email**
- 关闭 "Confirm email"，这样注册后能立即登录，不用收验证邮件
- 注意：自用没问题；若将来给真实患者用，建议保留验证以保安全

## 本地运行
```bash
npm install
npm run dev
```
打开后：首次注册账号 → 自动生成默认测量计划 → 开始记录。

## 部署到云端（Vercel 最省事）
1. 项目推到 GitHub
2. Vercel 导入，框架选 Vite
3. **关键**：在 Vercel 项目的 Environment Variables 里也填上
   `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`（跟 .env 一样）
4. Build Command 用 `npm run build`，Output Directory 用 `dist`
5. 部署，得到 https 网址

部署前检查：
- 本地 `npm run lint` 和 `npm run build` 需要通过
- Supabase 里 `glucose_slots`、`glucose_records` 的 RLS 必须开启
- 环境变量只能放 `anon public` key，不要放 `service_role` key

## iPhone 添加主屏幕
用 **Safari**（不能用 Chrome）打开网址 → 分享 → 添加到主屏幕。

## 数据库设计说明（为什么这么做）
- **slot_key 是稳定锚点**：记录关联的是 slot_key（如 `lunch_2h`），不是显示名。
  改名只改 label，数据照样连得上。
- **软删除**：停用时间点 = archived=true，不删行。同一 user 下 slot_key 唯一，
  恢复时复用同一行，历史数据自动重新连贯——解决「删了再加导致数据断裂」的问题。
- **行级安全(RLS)**：每个用户只能读写自己的数据，云端隔离。

## 客户隔离自检
- `supabase_security_check.sql`：在 Supabase SQL Editor 里运行，确认用户私有表已开启 RLS，并存在 `auth.uid() = user_id` 的策略。
- 当前 `glucose_slots`、`glucose_records` 是用户私有数据；食品 GI 表属于公共资料库，后续只开放读取，不存客户隐私。

## GI 食品库与控糖 Agent 方向
- `supabase_gi_meal_schema.sql`：预留本地 GI 食品库、食品别名、餐食记录、餐食明细表。
- `supabase_gi_seed.sql`：把 `data/food_gi_seed.csv` 的 starter 食品数据导入 Supabase。
- `data/food_gi_seed.csv`：初始 GI 食品种子表，用于验证本地检索和 Dify Agent 链路。
- `data/GI_DATA_POLICY.md`：GI 数据来源、授权边界和产品使用规则。
- 建议先整理本地食品表，再让 Dify Agent 读取或检索本地表。Agent 只解释和建议，不直接编造 GI 数值。
- 控糖建议优先看 GL：`GL = GI × 可利用碳水克数 / 100`。只看 GI 容易误导，因为同一种食物的实际影响还受份量、烹饪方式和搭配影响。

启用 GI 查询页：
1. 在 Supabase SQL Editor 运行 `supabase_gi_meal_schema.sql`
2. 再运行 `supabase_gi_seed.sql`
3. 重新打开 App，底部「饮食」页即可查询本地 GI/GL

## 下一步可做
- 饮食/用药/体征记录（已预留 kind 字段思路，可加新表）
- PDF 报表导出
- 家人查看（基于 RLS 加授权关系表）
