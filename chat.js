// Runs on Vercel's server, so secrets stay private.
export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });

  // Next step: read process.env.AI_API_KEY, call your AI provider,
  // and return { reply }. Also check the user is logged in and limit
  // requests, so strangers cannot spend your credits.
  return res.status(501).json({ error: 'AI is not connected yet.' });
}
