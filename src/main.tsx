import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/noto-serif-sc/400.css';
import '@fontsource/noto-serif-sc/600.css';
import '@fontsource/noto-serif-sc/700.css';
import '@fontsource/noto-sans-jp/400.css';
import '@fontsource/noto-sans-jp/600.css';
import '@fontsource/noto-sans-kr/400.css';
import '@fontsource/noto-sans-kr/600.css';
import './index.css';

const ResearchApp = lazy(() => import('./App'));
const ConsumerApp = lazy(() => import('./consumer/ConsumerApp'));

/**
 * Same repository, two editions:
 * - `VITE_APP_EDITION=public` forces the consumer edition for build:public.
 * - In normal dev/build, `?edition=public` opens the consumer edition without changing the research build.
 */
const forcedEdition = import.meta.env.VITE_APP_EDITION;
const isPublicEdition =
  forcedEdition === 'public' ||
  (forcedEdition !== 'research' &&
    new URLSearchParams(window.location.search).get('edition') === 'public');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      {isPublicEdition ? <ConsumerApp /> : <ResearchApp />}
    </Suspense>
  </StrictMode>
);
