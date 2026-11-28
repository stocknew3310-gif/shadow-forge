import { ipAddress, next } from '@vercel/functions';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const config = { entrypoint: 'proxy.js' };

function adminDb() {
  if (!process.env.FIREBASE_SERVICE_ACCOUNT_JSON || !process.env.FIREBASE_PROJECT_ID) {
    throw new Error('Server Firebase credentials are not configured');
  }
  if (!getApps().length) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    initializeApp({ credential: cert(serviceAccount), projectId: process.env.FIREBASE_PROJECT_ID });
  }
  return getFirestore();
}

function denyPage() {
  return new Response(`<!doctype html><html><head><meta name="viewport" content="width=device-width"><title>Access Denied</title></head><body style="background:#120d1c;color:#eee;font-family:Arial,sans-serif;min-height:100vh;display:grid;place-items:center"><main style="max-width:500px;padding:30px;text-align:center"><h1 style="color:#ff5964">ACCESS DENIED</h1><p>This IP address has been blocked by the site administrator.</p></main></body></html>`, {
    status: 403, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }
  });
}

export default async function proxy(request) {
  const ip = ipAddress(request) || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const url = new URL(request.url);
  try {
    const db = adminDb();
    const blocked = await db.collection('ipBlocks').where('ip', '==', ip).where('blocked', '==', true).limit(1).get();
    if (!blocked.empty) {
      await db.collection('activityLogs').add({ ip, event: 'blocked_request', details: url.pathname.slice(0,300), userAgent: (request.headers.get('user-agent') || '').slice(0,300), createdAt: new Date() });
      return denyPage();
    }
    // Server-side visit logging for every request (includes assets and pages).
    if (url.pathname === '/' || url.pathname === '/index.html') {
      await db.collection('activityLogs').add({ ip, event: 'server_page_visit', details: url.pathname, userAgent: (request.headers.get('user-agent') || '').slice(0,300), createdAt: new Date() });
    }
  } catch (err) {
    console.error('IP gate error:', err);
    // Fail closed: avoid delivering the site if the security database is unavailable.
    return new Response('Security check unavailable. Please try again later.', { status: 503, headers: { 'cache-control': 'no-store' } });
  }
  return next();
}
