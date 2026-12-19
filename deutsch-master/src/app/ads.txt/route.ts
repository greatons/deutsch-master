/** ads.txt for Google AdSense, generated from NEXT_PUBLIC_ADSENSE_CLIENT (ca-pub-XXXX). */
export function GET() {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? '';
  const pub = client.replace(/^ca-/, '');
  const body = pub ? `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n` : '# AdSense is not configured yet.\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
