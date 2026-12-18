import { NextResponse } from 'next/server';

/**
 * Digital Asset Links: proves to Android that this website and the Deutsch Master app belong together,
 * so the Trusted Web Activity opens full-screen without a browser bar.
 * Configure ANDROID_PACKAGE_NAME and ANDROID_SHA256_FINGERPRINTS in your environment.
 */
export function GET() {
  const pkg = process.env.ANDROID_PACKAGE_NAME ?? 'com.deutschmaster.app';
  const fingerprints = (process.env.ANDROID_SHA256_FINGERPRINTS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const body = fingerprints.length
    ? [{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: pkg, sha256_cert_fingerprints: fingerprints } }]
    : [];
  return NextResponse.json(body, { headers: { 'Cache-Control': 'public, max-age=3600' } });
}
