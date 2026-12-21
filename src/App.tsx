import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Home } from './pages/Home';
import { Explore } from './pages/Explore';
import { LessonPage } from './pages/Lesson';
import { Playground } from './pages/Playground';
import { LearningPaths } from './pages/LearningPaths';
import { Progress } from './pages/Progress';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/lessons/:slug" element={<LessonPage />} />
          <Route path="/playground" element={<Playground />} />
          <Route path="/learning-paths" element={<LearningPaths />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
