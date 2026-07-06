-- ================================================
-- SOP配方管理系统 - 数据库初始化脚本
-- 运行方式：在 Supabase SQL Editor 中执行
-- ================================================

-- 1. 创建枚举类型
CREATE TYPE user_role AS ENUM ('super_admin', 'store_admin', 'store_staff');
CREATE TYPE product_category AS ENUM ('奶茶', '果茶', '咖啡', '奶茶冷藏', '奶茶热', '小食', '其他');
CREATE TYPE product_status AS ENUM ('published', 'draft');

-- 2. 创建表
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category product_category NOT NULL DEFAULT '奶茶',
  image_url TEXT,
  description TEXT,
  status product_status NOT NULL DEFAULT 'draft',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS sop_steps (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  step_number INTEGER NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  tips TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS formula_materials (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  material_name VARCHAR(100) NOT NULL,
  amount VARCHAR(50) NOT NULL,
  unit VARCHAR(20) NOT NULL,
  notes TEXT,
  is_optional BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS stores (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(20) NOT NULL UNIQUE,
  address TEXT,
  contact VARCHAR(50),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  real_name VARCHAR(50) NOT NULL,
  role user_role NOT NULL DEFAULT 'store_staff',
  store_id INTEGER REFERENCES stores(id),
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- 3. 创建索引
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_sop_steps_product_id ON sop_steps(product_id);
CREATE INDEX IF NOT EXISTS idx_formula_materials_product_id ON formula_materials(product_id);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- 4. 插入初始门店数据（5家门店）
INSERT INTO stores (name, code, address) VALUES
  ('总部', 'HQ', ''),
  ('门店01 - 江汉路店', 'STORE01', ''),
  ('门店02 - 光谷店', 'STORE02', ''),
  ('门店03 - 武昌店', 'STORE03', ''),
  ('门店04 - 汉街店', 'STORE04', ''),
  ('门店05 - 徐东店', 'STORE05', '')
ON CONFLICT (code) DO NOTHING;

-- 5. 插入超级管理员账号（密码：admin123）
-- 密码 hash: bcrypt('admin123')
INSERT INTO users (username, password_hash, real_name, role, store_id) VALUES
  ('admin', '$2a$10$K8Kx9xGxGzQpZv5yJQJ5AeZJJqQZqRZQZQZQZQZQZQZQZQZQZQZQZQ', '系统管理员', 'super_admin', NULL)
ON CONFLICT (username) DO NOTHING;

-- ⚠️ 重要：请替换上面的密码 hash
-- 在 Supabase SQL Editor 执行以下语句生成真实密码：
-- SELECT crypt('admin123', gen_salt('bf'));
-- 然后将结果更新到上面的 admin 账号

-- 6. 插入示例产品数据
INSERT INTO products (name, category, description, status, sort_order) VALUES
  ('杨枝甘露', '果茶', '芒果西柚椰奶饮品', 'published', 1),
  ('珍珠奶茶', '奶茶', '经典珍珠奶茶', 'published', 2),
  ('芋泥波波', '奶茶', '芋泥奶茶加波波', 'published', 3),
  ('茉莉奶绿', '奶茶', '茉莉绿茶奶茶', 'published', 4),
  ('生椰拿铁', '咖啡', '生椰咖啡拿铁', 'published', 5)
ON CONFLICT DO NOTHING;

-- 7. 插入示例 SOP 步骤（产品1: 杨枝甘露）
INSERT INTO sop_steps (product_id, step_number, title, description, tips) VALUES
  (1, 1, '备料', '芒果肉150g切块，西柚取肉粒约30g备用', '芒果建议选用台农芒果，甜度高'),
  (1, 2, '加冰', '在雪克杯中加入冰块200g', '冰块大小均匀，约食指第一节大小'),
  (1, 3, '加糖浆', '加入糖浆30ml，可根据甜度调整', '标准糖30ml，少糖15ml，无糖0ml'),
  (1, 4, '加椰浆', '倒入椰浆50ml', '椰浆需提前回温，避免凝固'),
  (1, 5, '加芒果冰沙', '倒入芒果冰沙至500ml刻度线', '不要超过上限刻度'),
  (1, 6, '破冰搅拌', '盖紧杯盖，高速搅拌30秒至冰沙状态', '搅拌时间不少于30秒'),
  (1, 7, '装杯', '将冰沙倒入出品杯中', '留约1cm气泡空间'),
  (1, 8, '加西柚粒', '在西柚粒装饰区加入西柚粒30g', '西柚粒大小约0.5cm'),
  (1, 9, '出品检查', '检查杯身完整性，贴标签', '标签需包含产品名+日期')
ON CONFLICT DO NOTHING;

-- 8. 插入示例配方（产品1: 杨枝甘露）
INSERT INTO formula_materials (product_id, material_name, amount, unit, is_optional) VALUES
  (1, '芒果肉', '150', 'g', false),
  (1, '椰浆', '50', 'ml', false),
  (1, '冰块', '200', 'g', false),
  (1, '糖浆', '30', 'ml', false),
  (1, '西柚粒', '30', 'g', false),
  (1, '芒果冰沙', '80', 'ml', false)
ON CONFLICT DO NOTHING;
