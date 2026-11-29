export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim()
           || req.headers['x-real-ip']
           || req.socket?.remoteAddress
           || 'unknown';
  res.json({ ip });
}