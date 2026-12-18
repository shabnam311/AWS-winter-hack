import { HashRouter, Route, Routes } from 'react-router'
import { USE_MOCK } from './api/client'
import { ErrorBoundary } from './components/ErrorBoundary'
import { CookModePage } from './pages/CookModePage'
import { DevStatusPage } from './pages/DevStatusPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RecipeRoutePage } from './pages/RecipeRoutePage'
import { RecipesPage } from './pages/RecipesPage'
import { UploadPage } from './pages/UploadPage'

export default function App() {
  return (
    <ErrorBoundary>
      <HashRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/new" element={<UploadPage />} />
          <Route path="/recipes" element={<RecipesPage />} />
          <Route path="/r/:id" element={<RecipeRoutePage />} />
          <Route path="/r/:id/cook" element={<CookModePage />} />
          {USE_MOCK && <Route path="/dev/status" element={<DevStatusPage />} />}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </HashRouter>
    </ErrorBoundary>
  )
}
