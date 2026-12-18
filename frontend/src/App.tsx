import { BrowserRouter, Link, Route, Routes } from 'react-router';
import NewRecipe from './pages/NewRecipe';
import RecipePage from './pages/RecipePage';

function Home() {
  return (
    <main className="min-h-screen bg-[#FFF8EC] text-[#2B211C] flex flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-4xl font-bold">Andaaz Se</h1>
      <p className="text-lg">Record someone cooking. Get a recipe you can follow.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/new" className="rounded-xl bg-[#E4652E] px-6 py-4 font-semibold text-white">
          Upload a video
        </Link>
        <button className="rounded-xl border border-[#2B211C]/20 px-6 py-4 font-semibold">
          Try a sample
        </button>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/new" element={<NewRecipe />} />
        <Route path="/r/:id" element={<RecipePage />} />
      </Routes>
    </BrowserRouter>
  );
}
