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

/**
 * Same repository, two editions:
 * - `VITE_APP_EDITION=public` statically compiles only ConsumerApp so Pro code never enters dist-public.
 * - `VITE_APP_EDITION=research` statically compiles only ResearchApp so Public code never enters research builds.
 * - In default dev/build, `?edition=public` opens the consumer edition via lazy code-splitting.
 */
const EditionApp =
  import.meta.env.VITE_APP_EDITION === 'public'
    ? lazy(() => import('./consumer/ConsumerApp'))
    : import.meta.env.VITE_APP_EDITION === 'research'
      ? lazy(() => import('./App'))
      : new URLSearchParams(window.location.search).get('edition') === 'public'
        ? lazy(() => import('./consumer/ConsumerApp'))
        : lazy(() => import('./App'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <EditionApp />
    </Suspense>
  </StrictMode>
);
