import { createHonoApp } from '@/backend/hono/app';

const app = createHonoApp();

// Next.js 15 App Router에서 Hono 앱을 사용하기 위한 핸들러
const handler = (req: Request) => app.fetch(req);

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
export const OPTIONS = handler;
