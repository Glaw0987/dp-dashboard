// Vercel serverless function: POST /api/analyze
//
// Proxies the request body to the Anthropic Messages API, injecting the
// secret API key server-side. The key is read from process.env and is never
// shipped to the browser, so it stays out of the frontend bundle.
//
// Set ANTHROPIC_API_KEY in Vercel's project environment variables (and in
// .env.local for local development with `vercel dev`).

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'Server misconfigured: ANTHROPIC_API_KEY is not set' });
    return;
  }

  try {
    const upstream = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      // Vercel parses JSON request bodies automatically; forward as-is.
      body: JSON.stringify(req.body),
    });

    const data = await upstream.json();
    // Mirror Anthropic's status so the client can react to errors (4xx/5xx).
    res.status(upstream.status).json(data);
  } catch (err) {
    res.status(502).json({ error: 'Failed to reach the Anthropic API' });
  }
}
