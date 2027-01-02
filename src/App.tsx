import { useCallback, useState } from 'react';
import Home from './components/Home';
import MotionGame from './games/motion/MotionGame';
import GridGame from './games/grid/GridGame';
import DebugGame from './games/debug/DebugGame';
import { loadProgress, type Progress } from './lib/storage';

type Route = { screen: 'home' } | { screen: 'motion' | 'grid' | 'debug'; mode: 'exam' | 'practice'; key: number };

export default function App() {
  const [route, setRoute] = useState<Route>({ screen: 'home' });
  const [progress, setProgress] = useState<Progress>(() => loadProgress());

  const handleRecord = useCallback((p: Progress) => setProgress(p), []);
  const goHome = useCallback(() => setRoute({ screen: 'home' }), []);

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
        />
      )}
    </div>
  );
}
