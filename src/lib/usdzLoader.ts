export const SHINOBI_USDZ_URL =
  '/src/assets/images/Purple-Haired_Shinobi_-_Image_to_STL_-_Snapshap.usdz';

let cachedBuffer: ArrayBuffer | null = null;
let inflightPromise: Promise<ArrayBuffer> | null = null;
const progressListeners = new Set<(pct: number) => void>();

function notifyProgress(pct: number) {
  for (const listener of progressListeners) {
    listener(pct);
  }
}

export async function loadShinobiUsdzBuffer(
  onProgress?: (pct: number) => void,
): Promise<ArrayBuffer> {
  if (cachedBuffer) {
    onProgress?.(100);
    return cachedBuffer;
  }

  if (onProgress) {
    progressListeners.add(onProgress);
  }

  if (!inflightPromise) {
    inflightPromise = (async () => {
      const res = await fetch(SHINOBI_USDZ_URL);
      if (!res.ok) {
        throw new Error(`Failed to fetch 3D model (${res.status})`);
      }

      const contentLengthHeader = res.headers.get('content-length');
      const totalBytes = contentLengthHeader ? Number(contentLengthHeader) : 0;

      if (!res.body || !Number.isFinite(totalBytes) || totalBytes <= 0) {
        notifyProgress(45);
        const buf = await res.arrayBuffer();
        cachedBuffer = buf;
        notifyProgress(100);
        return buf;
      }

      const reader = res.body.getReader();
      const chunks: Uint8Array[] = [];
      let received = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.byteLength;
          const pct = Math.min(96, Math.round((received / totalBytes) * 96));
          notifyProgress(pct);
        }
      }

      const merged = new Uint8Array(received);
      let offset = 0;
      for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
      }

      cachedBuffer = merged.buffer;
      notifyProgress(100);
      return cachedBuffer;
    })();

    inflightPromise.catch(() => {
      inflightPromise = null;
    });
  }

  try {
    return await inflightPromise;
  } finally {
    if (onProgress) {
      progressListeners.delete(onProgress);
    }
  }
}
