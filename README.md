# SOP 配方管理系统

奶茶门店 SOP 配方查看与管理系统。

## 技术栈

- **前端框架**: Next.js 14 (App Router)
- **样式**: Tailwind CSS
- **数据库**: Supabase (PostgreSQL)
- **ORM**: Drizzle ORM
- **认证**: NextAuth.js
- **图标**: Lucide React
- **部署**: Vercel

## 本地开发

### 1. 安装依赖

```bash
cd sop-app
npm install
```

### 2. 配置环境变量

创建 `.env.local` 文件：

```env
# Supabase (从 https://supabase.com/dashboard 获取)
DATABASE_URL=postgresql://postgres.xxx.supabase.co:5432/postgres
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_random_secret_here

# Next.js
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. 初始化数据库

运行数据库迁移（Supabase SQL Editor 中执行 `supabase/schema.sql`）。

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 部署到 Vercel

1. Push 代码到 GitHub
2. 在 Vercel 导入项目
3. 添加环境变量
4. Deploy

## 账号说明

- **超级管理员**: 可访问全部功能
- **门店员工**: 仅可查看 SOP，无编辑权限

## 目录结构

```
src/
├── app/
│   ├── login/          # 登录页
│   ├── store/          # 门店端（员工查看SOP）
│   │   └── product/    # 产品详情页
│   ├── admin/          # 管理后台
│   │   ├── products/   # 产品管理
│   │   ├── sop/       # SOP编辑器
│   │   ├── formula/   # 配方管理
│   │   ├── stores/    # 门店管理
│   │   └── users/     # 账号管理
│   └── api/           # API 路由
├── lib/
│   ├── db/            # 数据库 ORM
│   └── auth.ts        # 认证配置
```
