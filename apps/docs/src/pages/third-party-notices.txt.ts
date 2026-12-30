import type { APIRoute } from 'astro';
import iconNotices from '@lafronzt/icons/notices.txt?raw';
import brandNotices from '@lafronzt/icons/notices-brands.txt?raw';

export const GET: APIRoute = () =>
  new Response(`${iconNotices}\n\n${'='.repeat(72)}\n\n${brandNotices}`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
