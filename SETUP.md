# 🧋 SOP 配方管理系统 - 部署指南

## 快速开始（本地开发）

### 第一步：注册 Supabase（云数据库）

1. 打开 https://supabase.com
2. 用 Google 账号登录（你的 `kim3682630@gmail.com`）
3. 点击 **New Project**
4. 填写：
   - Organization: 选择个人/随意
   - Name: `sop-system`
   - Database Password: **记住这个密码！**
   - Region: `Southeast Asia (Singapore)` 或 `Northeast Asia (Tokyo)`
5. 点击 **Create new project**，等待约 2 分钟创建完成

### 第二步：获取 Supabase 连接信息

1. 进入项目 → **Settings** → **Database**
2. 找到 **Connection string** → 选择 **URI**
3. 复制连接字符串，格式如下：
   ```
   postgresql://postgres.[ref]:[password]@aws-0-xx.pooler.supabase.com:6543/postgres
   ```
4. 同时记录：
   - **Project URL**: `https://[ref].supabase.co`
   - **anon/public key**: Settings → API → `Project API keys` → `anon public`

### 第三步：运行数据库初始化

1. 进入 Supabase 项目 → **SQL Editor**
2. 点击 **New Query**
3. 打开 `supabase/schema.sql` 文件，复制全部内容
4. 粘贴到 SQL Editor，点击 **Run**

### 第四步：设置超级管理员密码

在 SQL Editor 中执行：

```sql
-- 生成密码 hash（把 'admin123' 改成你想要的密码）
SELECT crypt('admin123', gen_salt('bf'));

-- 将结果（类似 $2a$10$xxx）复制，替换下面语句中的 [HASH]
UPDATE users SET password_hash = '[HASH]' WHERE username = 'admin';
```

### 第五步：配置本地环境

```bash
cd sop-app
cp .env.example .env.local
```

编辑 `.env.local`，填入刚才获取的信息：

```env
DATABASE_URL=postgresql://postgres.xxx:密码@aws-0-xxx.pooler.supabase.com:6543/postgres
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=（运行以下命令生成）
```

生成 NEXTAUTH_SECRET：
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 第六步：启动

```bash
cd sop-app
npm install
npm run dev
```

访问 http://localhost:3000

**初始账号**：`admin` / `admin123`

---

## 部署到 Vercel（线上）

### 方式一：GitHub 部署（推荐）

1. 将 `sop-app` 文件夹 Push 到 GitHub（新建仓库）
2. 打开 https://vercel.com
3. 用 GitHub 账号登录
4. 点击 **Add New** → **Project** → 导入你的 GitHub 仓库
5. Framework: **Next.js**（自动检测）
6. 添加环境变量（在 Vercel 项目 Settings → Environment Variables）：
   - `DATABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXTAUTH_URL` = 你的 Vercel 域名（如 `https://sop-app.vercel.app`）
   - `NEXTAUTH_SECRET`
   - `NEXT_PUBLIC_APP_URL`
7. 点击 **Deploy**

### 方式二：手动部署

```bash
npm i -g vercel
cd sop-app
vercel
```

---

## 给员工使用（添加到桌面）

员工只需访问系统 URL，用分配的账号登录。

**添加到桌面（PWA）**：
- iOS Safari：分享 → 添加到主屏幕
- Android Chrome：点击顶部安装提示，或菜单 → 添加到主屏幕
- 桌面浏览器：地址栏右侧安装图标

---

## 权限说明

| 角色 | 权限 |
|------|------|
| 超级管理员 (admin) | 全部功能 |
| 门店管理员 | 查看 SOP + 管理本店常用 SOP 草稿 |
| 门店员工 | 仅查看 SOP，无编辑权限 |

---

## 常见问题

**Q: 员工忘记密码怎么办？**
A: 管理员进入「账号管理」→ 新建账号分配给员工。

**Q: 如何添加新产品？**
A: 「产品管理」→ 点击右上角「新增产品」→ 填写名称和分类 → 保存后进入「SOP管理」编辑步骤。

**Q: 如何让员工看到 SOP？**
A: 确认产品状态为「已发布」（产品列表中显示绿色）。

**Q: 需要离线功能吗？**
A: 员工端已配置 PWA Service Worker，在线时自动缓存，门店断网时仍可查看已缓存的 SOP。
