let session = null;
let ort = null;

async function loadOrt() {
  if (ort !== null) return ort;
  try {
    ort = await import('onnxruntime-react-native');
  } catch {
    ort = null;
  }
  return ort;
}

function fallbackEmbedding(text, dims = 384) {
  const values = new Float32Array(dims);

  for (let i = 0; i < text.length; i += 1) {
    const index = i % dims;
    values[index] += ((text.charCodeAt(i) % 31) - 15) / 100;
  }

  return values;
}

export async function initializeEmbeddingSession(modelUri) {
  if (session) {
    return session;
  }

  if (!modelUri) {
    return null;
  }

  const loaded = await loadOrt();

  if (!loaded?.InferenceSession?.create) {
    return null;
  }

  try {
    session = await loaded.InferenceSession.create(modelUri);
    return session;
  } catch {
    return null;
  }
}

export async function generateEmbedding(text, modelUri) {
  if (!text?.trim()) {
    return new Float32Array(384);
  }

  const loaded = await initializeEmbeddingSession(modelUri);

  if (!loaded) {
    return fallbackEmbedding(text);
  }

  // Real tokenization/inference wiring is model-specific and should replace this placeholder.
  return fallbackEmbedding(text);
}
