// V2 FastAPI backend (/api/v2). 10.0.2.2 reaches the host from the Android emulator;
// set EXPO_PUBLIC_API_V2_URL for web (http://localhost:8000) or a phone (LAN IP).
export const API_V2_BASE_URL = process.env.EXPO_PUBLIC_API_V2_URL ?? 'http://10.0.2.2:8000';

export const API_REQUEST_TIMEOUT_MS = 15_000;

// A new analysis uploads a photo and runs the model on the server.
export const ANALYSIS_REQUEST_TIMEOUT_MS = 60_000;

// The assistant waits on the language model (the server allows it 20 s).
export const ASSISTANT_REQUEST_TIMEOUT_MS = 30_000;
