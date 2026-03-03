import React, { useEffect, useRef, useState } from 'react';
import { ReactLenis } from 'lenis/react';
import gsap from 'gsap';
import Projects from './components/Projects';
import ToggleSwitch from './components/ToggleSwitch';
import './App.css';

function App() {
  const lenisRef = useRef(null);
  const [showGradient, setShowGradient] = useState(true);

  useEffect(() => {
    function update(time) {
      lenisRef.current?.lenis?.raf(time * 1000);
    }
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
    };
  }, []);

  const handleToggle = () => setShowGradient(!showGradient);

  return (
    <ReactLenis root ref={lenisRef} autoRaf={false}>
      <ToggleSwitch
        isOn={showGradient}
        handleToggle={handleToggle}
        label="Magic Mode"
      />
      <div className={`section intro ${showGradient ? 'gradient-bg' : ''}`}>
        <div className="content">
          <h1 className="magic-text">Scroll to check the magic</h1>
          <p className="sub-text">Experience the flow of creativity</p>
        </div>
      </div>

      <Projects />

      <div className={`section outro ${showGradient ? 'gradient-bg' : ''}`}>
        <div className="content">
          <h1 className="magic-text">Scroll above to check again</h1>
          <p className="sub-text">The magic never ends</p>
        </div>
      </div>
    </ReactLenis>
  );
}

export default App;