
export default async function handler(req, res) {
  // Only accept POST requests
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  try {
    const { messages } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Please send a message."
      });
    }

    // AI provider will be connected here.
    return res.status(503).json({
      error: "NOVA AI is being connected. Please try again later."
    });

  } catch (error) {
    return res.status(500).json({
      error: "Something went wrong."
    });
  }
}
