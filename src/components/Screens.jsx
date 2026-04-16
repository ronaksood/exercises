import React from 'react';
import { Star, ChevronRight, Play, RefreshCw, Home, CheckCircle } from 'lucide-react';

export const Mascot = ({ type = 'idle', className = '', style = {} }) => {
  const src = type === 'celebrate' ? '/assets/gugglo_celebrate.png' : '/assets/gugglo_idle.png';
  return <img src={src} className={`mascot ${className}`} style={{ ...style, filter: 'drop-shadow(0 15px 20px rgba(0,0,0,0.2)) mix-blend-mode: multiply /* removes white but wait image might have background so we keep normal dropping */' }} alt="Gugglo Mascot" />;
};

export const IntroScreen = ({ onNext }) => (
  <div className="screen" style={{ zIndex: 10 }}>
    <h1 className="title">Gugglo Games!</h1>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '100%', marginTop: 20 }}>
      {/* Game 1 */}
      <div className="card" onClick={() => onNext(1)} style={{ cursor: 'pointer', transform: 'scale(1)', transition: 'transform 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
        <h3 style={{ color: "var(--primary)", marginBottom: 5 }}>Game 1</h3>
        <h2 style={{ fontSize: '1.4rem' }}>Hands Routine</h2>
        <p style={{ margin: '5px 0', fontSize: '0.9rem' }}>Up &rarr; Front &rarr; Down</p>
        <button className="btn-primary" style={{ marginTop: 10, padding: '10px 20px', fontSize: '1rem' }}>
          PLAY NOW <Play size={16} style={{ verticalAlign: 'middle', marginLeft: 5 }}/>
        </button>
      </div>

      {/* Game 2 */}
      <div className="card" onClick={() => onNext(2)} style={{ cursor: 'pointer', transform: 'scale(1)', transition: 'transform 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
        <h3 style={{ color: "var(--primary)", marginBottom: 5 }}>Game 2</h3>
        <h2 style={{ fontSize: '1.4rem' }}>Wing Flap + Clap</h2>
        <p style={{ margin: '5px 0', fontSize: '0.9rem' }}>Flap 2 times & Clap 2 times</p>
        <button className="btn-primary" style={{ marginTop: 10, padding: '10px 20px', fontSize: '1rem', background: 'var(--secondary)', boxShadow: '0 6px 0 var(--secondary-shadow)' }}>
          PLAY NOW <Play size={16} style={{ verticalAlign: 'middle', marginLeft: 5 }}/>
        </button>
      </div>
    </div>
    <Mascot type="idle" style={{ marginTop: 10, width: 140, height: 140 }} />
  </div>
);

export const GuideScreen = ({ onNext, gameId }) => (
  <div className="screen" style={{ zIndex: 10 }}>
    <h1 className="title" style={{ fontSize: '2rem', marginTop: 30 }}>{gameId === 1 ? 'Hands Routine' : 'Wing Flap + Clap'}</h1>
    <div className="speech-bubble" style={{ margin: '20px 0' }}>
      {gameId === 1 
        ? "Hi! I'm Gugglo! I will guide you to move your hands up, front, and down."
        : "Hi! I'm Gugglo! Move your hands like wings 2 times, and then clap 2 times!"}
    </div>
    <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
      <Mascot type="idle" style={{ transform: 'scale(1.2)' }} />
    </div>
    <button className="btn-primary" onClick={onNext} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
      Are you ready? <ChevronRight size={28}/>
    </button>
  </div>
);

export const CameraSetupScreen = ({ onNext, videoRef, canvasRef, isLoading }) => (
  <div className="screen">
    <h1 className="title" style={{ fontSize: '2rem' }}>Get Ready!</h1>
    <div className="speech-bubble" style={{ fontSize: '1rem', padding: '10px 15px' }}>
      Stand straight in front of the camera like this! Make sure we can see your hands and hips.
    </div>
    <div className="webcam-container" style={{ background: '#000', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#fff' }}>
      <video ref={videoRef} className="webcam-video" playsInline autoPlay muted />
      <canvas ref={canvasRef} className="webcam-canvas" />
    </div>
    <button className="btn-success" onClick={onNext} disabled={isLoading} style={{ marginTop: 20, width: '100%', opacity: isLoading ? 0.7 : 1 }}>
      {isLoading ? "Starting Camera..." : "I'm Ready!"}
    </button>
  </div>
);

export const CountdownScreen = ({ count }) => (
  <div className="screen" style={{ justifyContent: 'center' }}>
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
      {count}
    </div>
    <Mascot type="idle" style={{ width: 180, height: 180 }} />
  </div>
);

export const LiveExerciseScreen = ({ reps, targetReps, stepName, feedbackMsg, videoRef, canvasRef }) => (
  <div className="screen" style={{ padding: '10px' }}>
    <div className="card" style={{ padding: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
       <div style={{ flex: 1, textAlign: 'left' }}>
         <h2 style={{ color: 'var(--primary)', margin: 0, fontSize: '1.2rem' }}>{stepName}</h2>
         <p style={{ margin: 0, fontWeight: 800, color: 'var(--accent-shadow)', fontSize: '0.9rem' }}>{feedbackMsg}</p>
       </div>
       <div style={{ background: '#fff', padding: '5px 15px', borderRadius: 20, boxShadow: '0 4px 0 rgba(0,0,0,0.05)', textAlign: 'center' }}>
         <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#aaa', textTransform: 'uppercase' }}>Reps</span><br/>
         <span style={{ fontSize: '1.2rem', fontWeight: 900 }}>{reps}/{targetReps}</span>
       </div>
    </div>
    
    <div className="webcam-container" style={{ flex: 1, marginBottom: 10, minHeight: 300 }}>
       <video ref={videoRef} className="webcam-video" playsInline autoPlay muted />
       <canvas ref={canvasRef} className="webcam-canvas" />
    </div>

    <div className="progress-bar-container">
      <div className="progress-bar-fill" style={{ width: `${(reps / targetReps) * 100}%` }}></div>
    </div>

    <div style={{ display: 'flex', alignItems: 'center', width: '100%', height: 120, background: 'rgba(255,255,255,0.5)', borderRadius: 20, padding: 10 }}>
       <Mascot type="idle" className="mascot" style={{ width: 80, height: 80, animationDuration: '2s' }} />
       <div className="speech-bubble" style={{ flex: 1, marginLeft: 15, marginBottom: 0, padding: '10px 15px', fontSize: '1rem' }}>
          {feedbackMsg || "Follow my moves!"}
       </div>
    </div>
  </div>
);

export const CompleteScreen = ({ onRestart, reps, stars }) => (
  <div className="screen" style={{ justifyContent: 'center' }}>
    <h1 className="title">Well Done! 🎉</h1>
    <p style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: 20 }}>You completed the exercise!</p>
    
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '20px 0' }}>
       <Mascot type="celebrate" style={{ transform: 'scale(1.2)' }} />
    </div>
    
    <div className="card" style={{ margin: '30px 0', textAlign: 'left' }}>
       <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px dashed #eee', paddingBottom: 10, marginBottom: 10 }}>
          <span><CheckCircle size={18} style={{ color: 'var(--success)', verticalAlign: 'middle', marginRight: 5 }}/> Total Reps</span>
          <span style={{ fontWeight: 900 }}>{reps}/5</span>
       </div>
       <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px dashed #eee', paddingBottom: 10, marginBottom: 10 }}>
          <span>🔥 Calories Burned (Mock)</span>
          <span style={{ fontWeight: 900 }}>12 Cal</span>
       </div>
       <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>⭐ Stars Earned</span>
          <span style={{ fontWeight: 900, color: 'var(--accent-shadow)' }}>{stars}</span>
       </div>
    </div>
    
    <div style={{ display: 'flex', gap: 15, width: '100%' }}>
       <button className="btn-primary" style={{ flex: 1, fontSize: '1rem', background: '#ccc', boxShadow: '0 6px 0 #999', color: '#333' }} onClick={onRestart}>
         <RefreshCw size={20} style={{ verticalAlign: 'middle', marginRight: 5}}/> Try Again
       </button>
       <button className="btn-success" style={{ flex: 1, fontSize: '1rem' }} onClick={onRestart}>
         <Home size={20} style={{ verticalAlign: 'middle', marginRight: 5}}/> Home
       </button>
    </div>
  </div>
);
