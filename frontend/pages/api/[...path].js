const backendBaseUrl = (
  process.env.BACKEND_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');
const allowedEndpoints = new Set([
  'interview',
  'explain-code',
  'devops-assistant',
]);

export default async function handler(req, res) {
  const endpoint = Array.isArray(req.query.path) ? req.query.path.join('/') : '';
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!allowedEndpoints.has(endpoint)) {
    return res.status(404).json({ error: 'Endpoint not found' });
  }

  const form = new URLSearchParams();
  for (const [key, value] of Object.entries(req.body ?? {})) {
    if (typeof value === 'string') form.set(key, value);
  }

  let upstream;
  try {
    upstream = await fetch(`${backendBaseUrl}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
      signal: AbortSignal.timeout(60_000),
    });
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      return res.status(504).json({
        error: 'The backend did not respond in time. Please try again.',
      });
    }
    return res.status(502).json({
      error: 'Could not reach the backend. Check that the backend is running.',
    });
  }

  try {
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch {
    return res.status(502).json({
      error: 'The backend returned an invalid response. Check the backend logs.',
    });
  }
}
