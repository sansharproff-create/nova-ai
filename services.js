import { CreateMLCEngine } from "@mlc-ai/web-llm";

const MODEL_ID = "Llama-3.2-1B-Instruct-q4f16_1-MLC";

let enginePromise = null;

async function getEngine() {
  if (!("gpu" in navigator)) {
    throw new Error(
      "Your browser does not support WebGPU. NOVA AI cannot run its local model on this device."
    );
  }

  if (!enginePromise) {
    enginePromise = CreateMLCEngine(MODEL_ID, {
      initProgressCallback: (progress) => {
        console.log("NOVA AI loading:", progress.text);
      },
    }).catch((error) => {
      enginePromise = null;
      throw error;
    });
  }

  return enginePromise;
}

export async function sendToAI(messages) {
  try {
    const engine = await getEngine();

    const response = await engine.chat.completions.create({
      messages,
      temperature: 0.7,
      max_tokens: 512,
    });

    return response.choices[0]?.message?.content ||
      "I couldn't generate a response.";
  } catch (error) {
    throw new Error(error.message || "NOVA AI couldn't start.");
  }
}

export async function generateImage() {
  throw new Error("Image generation is not connected yet.");
}

export async function authenticate() {
  throw new Error("Accounts are not connected yet.");
}
