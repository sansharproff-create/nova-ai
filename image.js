// Free image generation with Cloudflare Workers AI. Secrets stay on the server.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });

  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!account || !token) return res.status(503).json({ error: 'Image generation is not connected yet.' });

  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim().slice(0, 1000) : '';
  if (!prompt) return res.status(400).json({ error: 'Describe the picture first.' });

  try {
    const r = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      }
    );
    const data = await r.json();
    const image = data.result?.image;
    if (!r.ok || !image) {
      console.error('Cloudflare error', r.status, data.errors);
      const error = r.status === 429
        ? 'The free image limit is reached. Try again tomorrow.'
        : 'Could not create that image. Try a different description.';
      return res.status(r.status === 429 ? 429 : 502).json({ error });
    }
    return res.status(200).json({ image: `data:image/jpeg;base64,${image}` });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: 'Could not reach the image service.' });
  }
}
