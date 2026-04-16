import React, { useState, useRef, useEffect } from 'react';
import './index.css';
import { IntroScreen, GuideScreen, CompleteScreen, Mascot } from './components/Screens';
import { usePoseTracker } from './hooks/usePoseTracker';
import { useExerciseLogic } from './hooks/useExerciseLogic';
import { useWingFlapClapLogic } from './hooks/useWingFlapClapLogic';
import { speakMsg } from './utils/audio';

const APP_STATES = {
  HOME: 'HOME',
  GUIDE: 'GUIDE',
  SETUP: 'SETUP',
  COUNTDOWN: 'COUNTDOWN',
  LIVE: 'LIVE',
  COMPLETE: 'COMPLETE'
};

const HANDS_STEP_NAMES = {
  1: "Step 1: Hands Up!",
  2: "Step 2: Hands Front!",
  3: "Step 3: Hands Down!"
};

const WING_STEP_NAMES = {
  1: "Stage 1: Wing Flaps",
  2: "Stage 2: Claps"
};

function ActiveSession({ onCompleteSession, onCancel, selectedGame }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [internalState, setInternalState] = useState('SETUP'); // SETUP -> COUNTDOWN -> LIVE
  const [countdown, setCountdown] = useState(3);
  
  const { isLoaded, poseData } = usePoseTracker(videoRef, canvasRef);
  const targetReps = 2; // 2 reps for each game
  
  const handsData = selectedGame === 1 && internalState === 'LIVE' ? poseData : null;
  const wingData = selectedGame === 2 && internalState === 'LIVE' ? poseData : null;

  const handsLogic = useExerciseLogic(
    handsData, 
    targetReps, 
    (finalReps, finalStars) => { if (selectedGame === 1) onCompleteSession(finalReps, finalStars); }
  );

  const wingLogic = useWingFlapClapLogic(
    wingData,
    targetReps,
    (finalReps, finalStars) => { if (selectedGame === 2) onCompleteSession(finalReps, finalStars); }
  );

  const activeLogic = selectedGame === 1 ? handsLogic : wingLogic;
  const { reps, currentStep, feedbackMsg, stars } = activeLogic;
  const subReps = activeLogic.subReps !== undefined ? activeLogic.subReps : reps;
  const currentStepName = selectedGame === 1 ? HANDS_STEP_NAMES[currentStep] : WING_STEP_NAMES[currentStep];

  useEffect(() => {
     if (internalState === 'COUNTDOWN') {
       if (countdown > 0) {
         speakMsg(countdown.toString());
         const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
         return () => clearTimeout(timer);
       } else {
         speakMsg("Let's go!");
         setInternalState('LIVE');
       }
     }
  }, [internalState, countdown]);

  return (
    <div className="screen" style={{ padding: internalState === 'LIVE' ? '10px' : '20px', zIndex: 10 }}>
      {internalState === 'SETUP' && (
        <div style={{ flex: 'none', width: '100%', textAlign: 'center' }}>
          <h1 className="title" style={{ fontSize: '2rem' }}>Get Ready!</h1>
          <div className="speech-bubble" style={{ fontSize: '1rem', padding: '10px 15px' }}>
            Stand straight in front of the camera like this! Make sure we can see your hands and hips.
          </div>
        </div>
      )}

      {internalState === 'LIVE' && (
        <div className="card" style={{ padding: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
           <div style={{ flex: 1, textAlign: 'left' }}>
             <h2 style={{ color: 'var(--primary)', margin: 0, fontSize: '1.2rem' }}>{currentStepName || "Follow Gugglo"}</h2>
             <p style={{ margin: 0, fontWeight: 800, color: 'var(--accent-shadow)', fontSize: '0.9rem' }}>{feedbackMsg}</p>
           </div>
           <div style={{ background: '#fff', padding: '5px 15px', borderRadius: 20, boxShadow: '0 4px 0 rgba(0,0,0,0.05)', textAlign: 'center' }}>
             <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#aaa', textTransform: 'uppercase' }}>
               {selectedGame === 2 ? (currentStep === 1 ? 'Flaps' : 'Claps') : 'Reps'}
             </span><br/>
             <span style={{ fontSize: '1.2rem', fontWeight: 900 }}>{selectedGame === 2 ? subReps : reps}/{targetReps}</span>
           </div>
        </div>
      )}

      {/* Persistent Webcam Container */}
      <div 
        className="webcam-container" 
        style={{ 
          display: internalState === 'COUNTDOWN' ? 'none' : 'flex',
          background: '#000', 
          justifyContent: 'center', 
          alignItems: 'center', 
          color: '#fff',
          ...(internalState === 'LIVE' ? { flex: 1, marginBottom: 10, minHeight: 300 } : {})
        }}
      >
        <video ref={videoRef} className="webcam-video" playsInline autoPlay muted />
        <canvas ref={canvasRef} className="webcam-canvas" />
      </div>

      {internalState === 'SETUP' && (
        <div style={{ width: '100%', marginTop: 20 }}>
          <button 
            className="btn-success" 
            onClick={() => { if (isLoaded) setInternalState('COUNTDOWN'); }} 
            disabled={!isLoaded} 
            style={{ width: '100%', opacity: !isLoaded ? 0.7 : 1 }}
          >
            {!isLoaded ? "Starting Camera..." : "I'm Ready!"}
          </button>
        </div>
      )}

      {internalState === 'LIVE' && (
        <div style={{ width: '100%' }}>
          <div className="progress-bar-container">
            <div className="progress-bar-fill" style={{ width: `${((selectedGame === 2 ? subReps : reps) / targetReps) * 100}%` }}></div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', width: '100%', height: 120, background: 'rgba(255,255,255,0.5)', borderRadius: 20, padding: 10 }}>
             <Mascot type="idle" className="mascot" style={{ width: 80, height: 80, animationDuration: '2s' }} />
             <div className="speech-bubble" style={{ flex: 1, marginLeft: 15, marginBottom: 0, padding: '10px 15px', fontSize: '1rem' }}>
                {feedbackMsg || "Follow my moves!"}
             </div>
          </div>
        </div>
      )}

      {internalState === 'COUNTDOWN' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, width: '100%' }}>
          <h1 className="title" style={{ fontSize: '2.5rem' }}>Exercise will start in</h1>
          <div style={{
            width: 150, height: 150, 
            borderRadius: '50%', background: '#fff', 
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            fontSize: '6rem', fontWeight: '900', color: 'var(--primary)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1), inset 0 0 0 10px var(--accent)',
            animation: 'pulse 1s infinite',
            margin: '40px 0'
          }}>
            {countdown}
          </div>
          <Mascot type="idle" style={{ width: 180, height: 180 }} />
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [appState, setAppState] = useState(APP_STATES.HOME);
  const [sessionResults, setSessionResults] = useState({ reps: 0, stars: 0 });
  const [selectedGame, setSelectedGame] = useState(1);

  return (
    <>
      {appState === APP_STATES.HOME && (
        <IntroScreen onNext={(gameId) => {
           setSelectedGame(gameId);
           speakMsg(gameId === 1 ? "Hands Routine selected!" : "Wing Flap and Clap selected!");
           setAppState(APP_STATES.GUIDE);
        }} />
      )}
      
      {appState === APP_STATES.GUIDE && (
        <GuideScreen gameId={selectedGame} onNext={() => setAppState(APP_STATES.SETUP)} />
      )}
      
      {(appState === APP_STATES.SETUP || appState === APP_STATES.COUNTDOWN || appState === APP_STATES.LIVE) && (
        <ActiveSession 
          selectedGame={selectedGame}
          onCompleteSession={(reps, stars) => {
            setSessionResults({ reps, stars });
            speakMsg("Amazing job! You finished the exercise!");
            setAppState(APP_STATES.COMPLETE);
          }} 
        />
      )}
      
      {appState === APP_STATES.COMPLETE && (
        <CompleteScreen 
           reps={sessionResults.reps}
           stars={sessionResults.stars}
           onRestart={() => setAppState(APP_STATES.HOME)} 
        />
      )}
    </>
  );
}
