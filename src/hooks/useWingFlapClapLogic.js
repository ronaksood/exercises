import { useState, useEffect, useRef } from 'react';
import { speakRandomPositive } from '../utils/audio';

const STAGES = {
  WING_FLAP: 'WING_FLAP',
  CLAP: 'CLAP'
};

const FLAP_STATES = { UP: 0, DOWN: 1 };
const CLAP_STATES = { APART: 0, TOGETHER: 1 };

const LANDMARKS = {
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_INDEX: 19,
  RIGHT_INDEX: 20
};

export function useWingFlapClapLogic(poseData, targetRounds = 2, onComplete) {
  const [currentStage, setCurrentStage] = useState(STAGES.WING_FLAP);
  const [reps, setReps] = useState(0); // number of rounds
  const [subReps, setSubReps] = useState(0); // flaps or claps within the stage
  const [stars, setStars] = useState(0);
  const [feedbackMsg, setFeedbackMsg] = useState("Move your hands like wings!");
  const [currentStepName, setCurrentStepName] = useState(1); // 1 = flaps, 2 = claps

  const flapState = useRef(FLAP_STATES.DOWN);
  const clapState = useRef(CLAP_STATES.APART);

  const holdFrames = useRef(0);
  const requiredFrames = 4; // Faster response for repeated movements like flaps/claps

  useEffect(() => {
    if (!poseData || !poseData.landmarks || poseData.landmarks.length === 0) return;

    const landmarks = poseData.landmarks[0];
    const leftWrist = landmarks[LANDMARKS.LEFT_WRIST];
    const rightWrist = landmarks[LANDMARKS.RIGHT_WRIST];
    const leftShoulder = landmarks[LANDMARKS.LEFT_SHOULDER];
    const rightShoulder = landmarks[LANDMARKS.RIGHT_SHOULDER];
    
    // For claps, we can use wrist or index finger distance
    const leftIndex = landmarks[LANDMARKS.LEFT_INDEX] || leftWrist;
    const rightIndex = landmarks[LANDMARKS.RIGHT_INDEX] || rightWrist;

    if (!leftWrist || !rightWrist || !leftShoulder || !rightShoulder) return;

    let conditionMet = false;

    if (currentStage === STAGES.WING_FLAP) {
      // Wing flaps require arms to be somewhat extended sideways
      // X distance between wrists should be greater than shoulder width
      const shoulderWidth = Math.abs(leftShoulder.x - rightShoulder.x);
      const wristDistanceX = Math.abs(leftWrist.x - rightWrist.x);
      const avgWristY = (leftWrist.y + rightWrist.y) / 2;
      const avgShoulderY = (leftShoulder.y + rightShoulder.y) / 2;

      // Ensure arms are reasonably outstretched (not simply raising hands forward)
      if (wristDistanceX > shoulderWidth * 1.5) {
         if (flapState.current === FLAP_STATES.DOWN) {
            // Need to move UP (above roughly shoulders)
            if (avgWristY < avgShoulderY + 0.1) {
               conditionMet = true;
            }
         } else {
            // Need to move DOWN (below chest)
            if (avgWristY > avgShoulderY + 0.2) {
               conditionMet = true;
            }
         }
      }
    } else if (currentStage === STAGES.CLAP) {
      // Claps require distance between left and right hands to be very small, then large
      const dx = leftIndex.x - rightIndex.x;
      const dy = leftIndex.y - rightIndex.y;
      const distance = Math.sqrt(dx*dx + dy*dy);
      
      if (clapState.current === CLAP_STATES.APART) {
         // Need to clap together
         if (distance < 0.1) { // 10% of screen width apart
            conditionMet = true;
         }
      } else {
         // Need to move apart
         if (distance > 0.25) { 
            conditionMet = true;
         }
      }
    }

    if (conditionMet) {
       holdFrames.current += 1;
       if (holdFrames.current >= requiredFrames) {
          holdFrames.current = 0;
          
          if (currentStage === STAGES.WING_FLAP) {
             if (flapState.current === FLAP_STATES.DOWN) {
                flapState.current = FLAP_STATES.UP;
                setFeedbackMsg("Now flap down!");
             } else {
                flapState.current = FLAP_STATES.DOWN;
                setSubReps(r => {
                   const newFlapReps = r + 1;
                   if (newFlapReps >= 2) {
                      // Move to Claps
                      setCurrentStage(STAGES.CLAP);
                      setCurrentStepName(2); // Step 2: Claps
                      setFeedbackMsg("Awesome! Now Clap your hands!");
                      return 0; // reset sub reps for claps
                   } else {
                      setFeedbackMsg("1 More Flap!");
                      return newFlapReps;
                   }
                });
             }
          } else if (currentStage === STAGES.CLAP) {
             if (clapState.current === CLAP_STATES.APART) {
                clapState.current = CLAP_STATES.TOGETHER;
                setFeedbackMsg("Open arms!");
             } else {
                clapState.current = CLAP_STATES.APART;
                setSubReps(r => {
                   const newClapReps = r + 1;
                   if (newClapReps >= 2) {
                      // Completed a full round!
                      setStars(s => s + 3); // 3 stars per round
                      setReps(prev => {
                         const newReps = prev + 1;
                         speakRandomPositive();
                         if (newReps >= targetRounds) {
                            onComplete(newReps, stars + 3);
                            setFeedbackMsg("Exercise Complete!");
                         } else {
                            setCurrentStage(STAGES.WING_FLAP);
                            setCurrentStepName(1);
                            setFeedbackMsg("Great round! Let's Wing Flap again!");
                         }
                         return newReps;
                      });
                      return 0;
                   } else {
                      setFeedbackMsg("1 More Clap!");
                      return newClapReps;
                   }
                });
             }
          }
       }
    } else {
       // Slightly more forgiving reset for dynamic motions
       holdFrames.current = Math.max(0, holdFrames.current - 1);
    }
  }, [poseData, currentStage, targetRounds, onComplete, stars]);

  return { reps, currentStep: currentStepName, feedbackMsg, stars, subReps };
}
