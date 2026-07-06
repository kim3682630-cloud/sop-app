import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { products, sopSteps, formulaMaterials } from '@/lib/db/schema';
import { eq, asc } from 'drizzle-orm';
import { requireAuth } from '@/lib/auth-api';

// GET /api/products - 门店端：获取已发布产品列表
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const id = searchParams.get('id');

    // 单个产品详情
    if (id) {
      const [product] = await db.select().from(products).where(eq(products.id, Number(id))).limit(1);
      if (!product) return NextResponse.json({ error: '产品不存在' }, { status: 404 });

      const steps = await db
        .select()
        .from(sopSteps)
        .where(eq(sopSteps.productId, Number(id)))
        .orderBy(asc(sopSteps.stepNumber));

      const materials = await db
        .select()
        .from(formulaMaterials)
        .where(eq(formulaMaterials.productId, Number(id)));

      return NextResponse.json({ product, steps, materials });
    }

    // 列表查询
    let query = db.select().from(products).where(eq(products.status, 'published')).orderBy(asc(products.sortOrder));

    const results = await db.select().from(products).orderBy(asc(products.sortOrder));

    let filtered = results.filter(p => p.status === 'published');
    if (category && category !== '全部') {
      filtered = filtered.filter(p => p.category === category);
    }
    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter(p => p.name.toLowerCase().includes(s));
    }

    return NextResponse.json(filtered);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}

// POST /api/products - 新增产品（仅管理员）
export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = await req.json();
    const { name, category, imageUrl, description } = body;

    if (!name) return NextResponse.json({ error: '产品名称不能为空' }, { status: 400 });

    const [product] = await db.insert(products).values({
      name,
      category: category || '奶茶',
      imageUrl: imageUrl || null,
      description: description || null,
      status: 'draft',
    }).returning();

    return NextResponse.json(product, { status: 201 });
  } catch (e: any) {
    if (e.message === 'UNAUTHORIZED') return NextResponse.json({ error: '请先登录' }, { status: 401 });
    if (e.message === 'FORBIDDEN') return NextResponse.json({ error: '无权限' }, { status: 403 });
    console.error(e);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
