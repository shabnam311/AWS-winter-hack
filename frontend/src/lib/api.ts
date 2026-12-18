const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') ?? '';

export interface PresignedPost {
  url: string;
  fields: Record<string, string>;
}

export interface UploadInitResponse {
  recipeId: string;
  editKey: string;
  video: PresignedPost;
  frames: Record<string, PresignedPost>;
}

export interface RecipeResponse {
  status: 'UPLOADING' | 'PROCESSING' | 'READY' | 'FAILED';
  stage?: string | null;
  error?: string | null;
  updates: Array<{
    target: string;
    value: string;
    by: 'cook' | 'family';
    when: string;
  }>;
  recipe?: unknown;
  videoUrl?: string;
}

function getApiBase(): string {
  if (!API_BASE) {
    throw new Error('VITE_API_URL is not configured. Set it in frontend/.env.local or Amplify.');
  }
  return API_BASE;
}

async function uploadToS3(post: PresignedPost, file: Blob, filename: string): Promise<void> {
  const form = new FormData();
  for (const [k, v] of Object.entries(post.fields)) {
    form.append(k, v);
  }
  form.append('file', file, filename);

  const res = await fetch(post.url, { method: 'POST', body: form });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`S3 upload failed (${res.status}): ${text || res.statusText}`);
  }
}

async function extractFrames(
  videoFile: File,
  onProgress?: (msg: string) => void,
): Promise<Map<number, Blob>> {
  const frames = new Map<number, Blob>();
  const url = URL.createObjectURL(videoFile);

  try {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.src = url;

    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error('Could not read video metadata.'));
    });

    const duration = Math.min(Math.floor(video.duration || 0), 600);
    const step = duration > 300 ? Math.ceil(duration / 150) : 2;
    const seconds: number[] = [];
    for (let s = 0; s <= duration && seconds.length < 300; s += step) {
      seconds.push(s);
    }
    if (seconds.length === 0) seconds.push(0);

    const canvas = document.createElement('canvas');
    const maxW = 720;
    const scale = video.videoWidth > maxW ? maxW / video.videoWidth : 1;
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return frames;

    for (let i = 0; i < seconds.length; i++) {
      const s = seconds[i];
      onProgress?.(`Extracting frames (${i + 1}/${seconds.length})...`);
      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          video.removeEventListener('seeked', onSeeked);
          resolve();
        };
        video.addEventListener('seeked', onSeeked);
        video.currentTime = Math.min(s, Math.max(0, (video.duration || 0) - 0.05));
      });

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.8),
      );
      if (blob && blob.size <= 300_000) {
        frames.set(s, blob);
      }
    }
  } finally {
    URL.revokeObjectURL(url);
  }

  return frames;
}

export async function createRecipe(
  file: File,
  consent: boolean,
  onProgress?: (msg: string) => void,
): Promise<{ recipeId: string; editKey: string }> {
  const base = getApiBase();

  onProgress?.('Preparing video frames...');
  const frameMap = await extractFrames(file, onProgress);
  const frameSeconds = Array.from(frameMap.keys());
  if (frameSeconds.length === 0) frameSeconds.push(0);

  onProgress?.('Requesting upload URLs...');
  const initRes = await fetch(`${base}/uploads`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ frameSeconds, consent }),
  });

  const initData = await initRes.json();
  if (!initRes.ok) {
    throw new Error(initData.error || `Upload init failed (${initRes.status})`);
  }

  const { recipeId, editKey, video, frames } = initData as UploadInitResponse;

  // Save editKey locally so the creator can edit/retry later
  try {
    localStorage.setItem(`editKey:${recipeId}`, editKey);
  } catch {
    // ignore storage quota errors
  }

  let done = 0;
  const total = frameMap.size + 1;
  onProgress?.(`Uploading video and frames (0/${total})...`);

  const videoBlob = file.type === 'video/mp4' ? file : new Blob([file], { type: 'video/mp4' });
  await uploadToS3(video, videoBlob, `${recipeId}.mp4`);
  done += 1;
  onProgress?.(`Uploaded video (${done}/${total})...`);

  for (const [sec, blob] of frameMap.entries()) {
    const post = frames[String(sec)];
    if (post) {
      await uploadToS3(post, blob, `${String(sec).padStart(5, '0')}.jpg`);
    }
    done += 1;
    onProgress?.(`Uploading frames (${done}/${total})...`);
  }

  onProgress?.('Starting recipe processing...');
  const procRes = await fetch(`${base}/recipes/${recipeId}/process`, {
    method: 'POST',
    headers: { 'x-edit-key': editKey },
  });
  const procData = await procRes.json().catch(() => ({}));
  if (!procRes.ok) {
    throw new Error(procData.error || `Failed to start processing (${procRes.status})`);
  }

  onProgress?.('Processing started!');
  return { recipeId, editKey };
}

export async function getRecipe(recipeId: string): Promise<RecipeResponse> {
  const base = getApiBase();
  const res = await fetch(`${base}/recipes/${recipeId}`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Failed to fetch recipe (${res.status})`);
  }
  return data as RecipeResponse;
}
