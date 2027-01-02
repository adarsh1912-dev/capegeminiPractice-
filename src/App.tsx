import { useCallback, useEffect, useRef, useState } from 'react';
import Home from './components/Home';
import MotionGame from './games/motion/MotionGame';
import GridGame from './games/grid/GridGame';
import DebugGame from './games/debug/DebugGame';
import { loadProgress, type Progress } from './lib/storage';

type Route = { screen: 'home' } | { screen: 'motion' | 'grid' | 'debug'; mode: 'exam' | 'practice'; key: number };

export default function App() {
  const [route, setRoute] = useState<Route>({ screen: 'home' });
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [backRequest, setBackRequest] = useState(0);
  const routeRef = useRef<Route>(route);
  routeRef.current = route;
  const pushedRef = useRef(false);

  const handleRecord = useCallback((p: Progress) => setProgress(p), []);
  const goHome = useCallback(() => setRoute({ screen: 'home' }), []);

  // Browser back: leave the current sub-screen for Home.
  useEffect(() => {
    const onPop = () => {
      if (routeRef.current.screen !== 'home') {
        setBackRequest((n) => n + 1);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Push one history entry whenever we enter a sub-screen.
  useEffect(() => {
    if (route.screen === 'home') {
      pushedRef.current = false;
      return;
    }
    if (pushedRef.current) return;
    pushedRef.current = true;
    try { window.history.pushState({}, '', window.location.href); } catch { /* ignore */ }
  }, [route.screen]);

  return (
    <div className="min-h-screen">
      {route.screen === 'home' && <Home progress={progress} go={setRoute} />}
      {route.screen === 'motion' && (
        <MotionGame
          key={route.key}
          mode={route.mode}
          progress={progress}
          resetKey={route.key}
          onHome={goHome}
          onRecord={handleRecord}
          backRequest={backRequest}
        />
      )}
      {route.screen === 'grid' && (
        <GridGame
          key={route.key}
          mode={route.mode}
          progress={progress}
          resetKey={route.key}
          onHome={goHome}
          onRecord={handleRecord}
          backRequest={backRequest}
        />
      )}
      {route.screen === 'debug' && (
        <DebugGame
          key={route.key}
          mode={route.mode}
          progress={progress}
          resetKey={route.key}
          onHome={goHome}
          onRecord={handleRecord}
          backRequest={backRequest}
        />
      )}
    </div>
  );
}
