import NextAuth from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      role: string;
      storeId: number | null;
      username: string;
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: string;
    storeId: number | null;
    username: string;
  }
}
