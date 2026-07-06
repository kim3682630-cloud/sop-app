import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { formulaMaterials } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { requireAuth } from '@/lib/auth-api';

// PUT /api/formula?productId=1 - 批量更新配方
export async function PUT(req: NextRequest) {
  try {
    await requireAuth();
    const { searchParams } = new URL(req.url);
    const productId = Number(searchParams.get('productId'));
    const body = await req.json();
    const { materials } = body;

    if (!productId) return NextResponse.json({ error: '缺少 productId' }, { status: 400 });

    // 删除旧的配方
    await db.delete(formulaMaterials).where(eq(formulaMaterials.productId, productId));

    if (materials && materials.length > 0) {
      const newMaterials = materials.map((m: any) => ({
        productId,
        materialName: m.materialName,
        amount: m.amount,
        unit: m.unit,
        notes: m.notes || null,
        isOptional: m.isOptional || false,
      }));
      await db.insert(formulaMaterials).values(newMaterials);
    }

    const saved = await db.select().from(formulaMaterials).where(eq(formulaMaterials.productId, productId));
    return NextResponse.json(saved);
  } catch (e: any) {
    if (e.message === 'UNAUTHORIZED') return NextResponse.json({ error: '请先登录' }, { status: 401 });
    if (e.message === 'FORBIDDEN') return NextResponse.json({ error: '无权限' }, { status: 403 });
    console.error(e);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
