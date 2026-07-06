import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users, stores } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '@/lib/auth-api';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    await requireAdmin();
    const allUsers = await db.select().from(users).orderBy(users.createdAt);
    const allStores = await db.select().from(stores);

    const result = allUsers.map(user => {
      const store = allStores.find(s => s.id === user.storeId);
      return { ...user, passwordHash: undefined, store };
    });

    return NextResponse.json(result);
  } catch (e: any) {
    if (e.message === 'UNAUTHORIZED') return NextResponse.json({ error: '请先登录' }, { status: 401 });
    if (e.message === 'FORBIDDEN') return NextResponse.json({ error: '无权限' }, { status: 403 });
    console.error(e);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { username, password, realName, role, storeId } = body;

    if (!username || !password || !realName) {
      return NextResponse.json({ error: '用户名、密码、姓名不能为空' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [user] = await db.insert(users).values({
      username,
      passwordHash,
      realName,
      role: role || 'store_staff',
      storeId: storeId || null,
    }).returning();

    return NextResponse.json({ ...user, passwordHash: undefined }, { status: 201 });
  } catch (e: any) {
    if (e.message === 'UNAUTHORIZED') return NextResponse.json({ error: '请先登录' }, { status: 401 });
    if (e.message === 'FORBIDDEN') return NextResponse.json({ error: '无权限' }, { status: 403 });
    console.error(e);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
