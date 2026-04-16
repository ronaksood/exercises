import { useState, useEffect, useRef } from 'react';
import { speakRandomPositive } from '../utils/audio';

const STATES = {
  IDLE: 0,
  HANDS_UP: 1,
  HANDS_FRONT: 2,
  HANDS_DOWN: 3,
};

const LANDMARKS = {
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24
};

export function useExerciseLogic(poseData, targetReps = 5, onComplete) {
  const [currentStep, setCurrentStep] = useState(STATES.HANDS_UP); // Expected next step
  const [reps, setReps] = useState(0);
  const [stars, setStars] = useState(0); // Mock stars score
  const [feedbackMsg, setFeedbackMsg] = useState("");
  
  const holdFrames = useRef(0);
  const requiredFrames = 8; // Need to hold pose for ~8 frames to confirm

  useEffect(() => {
    if (!poseData || !poseData.landmarks || poseData.landmarks.length === 0) return;

    const landmarks = poseData.landmarks[0];
    
    const leftWrist = landmarks[LANDMARKS.LEFT_WRIST];
    const rightWrist = landmarks[LANDMARKS.RIGHT_WRIST];
    const leftShoulder = landmarks[LANDMARKS.LEFT_SHOULDER];
    const rightShoulder = landmarks[LANDMARKS.RIGHT_SHOULDER];
    const leftHip = landmarks[LANDMARKS.LEFT_HIP];
    const rightHip = landmarks[LANDMARKS.RIGHT_HIP];

    if (!leftWrist || !rightWrist || !leftShoulder || !rightShoulder || !leftHip || !rightHip) return;

    // Averages
    const avgWristY = (leftWrist.y + rightWrist.y) / 2;
    const avgShoulderY = (leftShoulder.y + rightShoulder.y) / 2;
    const avgHipY = (leftHip.y + rightHip.y) / 2;
    
    // MediaPipe Z axis - negative is closer to camera. 
    // We can use it to determine "front" but it can be noisy.
    const avgWristZ = (leftWrist.z + rightWrist.z) / 2;

    let isPoseMet = false;

    if (currentStep === STATES.HANDS_UP) {
      if (avgWristY < avgShoulderY) {
        isPoseMet = true;
      } else {
        setFeedbackMsg("Raise hands above shoulders!");
      }
    } else if (currentStep === STATES.HANDS_FRONT) {
      // Roughly chest level and somewhat forward (negative Z)
      // Since kids vary, we just check they brought hands down from UP, but not fully down
      if (avgWristY > avgShoulderY && avgWristY < avgHipY) {
         isPoseMet = true;
      } else {
         setFeedbackMsg("Bring hands in front of you!");
      }
    } else if (currentStep === STATES.HANDS_DOWN) {
      if (avgWristY > avgHipY) {
         isPoseMet = true;
      } else {
         setFeedbackMsg("Now hands all the way down!");
      }
    }

    if (isPoseMet) {
      holdFrames.current += 1;
      
      if (holdFrames.current >= requiredFrames) {
         // Step completed!
         holdFrames.current = 0;
         setStars(prev => prev + 1); // Mock star bump

         if (currentStep === STATES.HANDS_UP) {
            setCurrentStep(STATES.HANDS_FRONT);
            setFeedbackMsg("Good! Now Hands Front!");
         } else if (currentStep === STATES.HANDS_FRONT) {
            setCurrentStep(STATES.HANDS_DOWN);
            setFeedbackMsg("Great! Now Hands Down!");
         } else if (currentStep === STATES.HANDS_DOWN) {
            setReps(r => {
               const newReps = r + 1;
               speakRandomPositive();
               if (newReps >= targetReps) {
                  onComplete(newReps, stars); // trigger finish
                  setFeedbackMsg("Exercise Complete!");
               } else {
                  setFeedbackMsg("Rep complete! Hands Up again!");
                  setCurrentStep(STATES.HANDS_UP); // reset for next rep
               }
               return newReps;
            });
         }
      }
    } else {
       // reset hold if they break pose
       holdFrames.current = 0;
    }

  }, [poseData, currentStep, reps, targetReps, onComplete, stars]);

  return { reps, currentStep, feedbackMsg, stars };
}
