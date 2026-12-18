import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getRecipe, type RecipeResponse } from '../lib/api';

export default function RecipePage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<RecipeResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function poll() {
      if (!id || cancelled) return;
      try {
        const res = await getRecipe(id);
        if (cancelled) return;
        setData(res);
        setError('');
        if (res.status !== 'READY' && res.status !== 'FAILED') {
          timer = setTimeout(poll, 5000);
        }
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load recipe.');
        timer = setTimeout(poll, 5000);
      }
    }

    poll();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [id]);

  return (
    <main className="min-h-screen bg-[#FFF8EC] text-[#2B211C] p-6">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">Recipe {id}</h1>
          <Link to="/new" className="text-sm underline">
            Upload another
          </Link>
        </div>

        {error && <p className="text-sm font-medium text-red-700">{error}</p>}
        <pre className="overflow-x-auto rounded-xl border border-[#2B211C]/15 bg-white p-4 text-xs">
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    </main>
  );
}
