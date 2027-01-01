// All outside connections live here. NEVER put secret keys in this file:
// everything in the frontend is visible to visitors.

// Calls your own server function (api/chat.js), which holds the secret key.
export async function sendToAI(messages) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'AI is not connected yet.');
  return data.reply;
}

export async function generateImage() {
  throw new Error('Image generation is not connected yet.');
}

// Supabase will be added here in the next step.
export async function authenticate() {
  throw new Error('Accounts are not connected yet. Nothing was sent or saved.');
}
