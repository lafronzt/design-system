import type { APIRoute } from 'astro';
import iconNotices from '@lafronzt/icons/notices.txt?raw';

export const GET: APIRoute = () =>
  new Response(iconNotices, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
