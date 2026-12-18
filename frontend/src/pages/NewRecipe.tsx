import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { createRecipe } from '../lib/api';

export default function NewRecipe() {
  const navigate = useNavigate();
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !consent || busy) return;

    setError('');
    setBusy(true);
    setProgress('Starting...');

    try {
      const { recipeId } = await createRecipe(file, consent, setProgress);
      navigate(`/r/${recipeId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FFF8EC] text-[#2B211C] p-6">
      <div className="mx-auto max-w-lg space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">New Recipe</h1>
          <Link to="/" className="text-sm underline">
            Home
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-[#2B211C]/15 bg-white p-5">
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              disabled={busy}
              className="mt-1 h-4 w-4 accent-[#E4652E]"
            />
            <span>The cook agreed to be recorded and have this recipe shared.</span>
          </label>

          <div className="space-y-1">
            <label className="block text-sm font-medium" htmlFor="video-file">
              Cooking video (MP4, 60–90s recommended)
            </label>
            <input
              id="video-file"
              type="file"
              accept="video/mp4,video/*"
              disabled={busy}
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={!file || !consent || busy}
            className="w-full rounded-xl bg-[#E4652E] px-5 py-3 font-semibold text-white disabled:opacity-50"
          >
            {busy ? 'Uploading...' : 'Create Recipe'}
          </button>

          {progress && <p className="text-sm text-[#2B211C]/80">{progress}</p>}
          {error && <p className="text-sm font-medium text-red-700">{error}</p>}
        </form>
      </div>
    </main>
  );
}
