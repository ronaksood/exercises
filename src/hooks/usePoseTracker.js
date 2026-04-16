import { useState, useEffect, useRef } from 'react';
import { PoseLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export function usePoseTracker(videoRef, canvasRef) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [poseData, setPoseData] = useState(null);
  const poseLandmarker = useRef(null);
  const animationRef = useRef(null);
  const lastVideoTime = useRef(-1);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );

        poseLandmarker.current = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numPoses: 1,
        });

        if (active) setIsLoaded(true);
      } catch (err) {
        console.error("Failed to load MediaPipe Tasks Vision", err);
      }
    }

    init();

    return () => {
      active = false;
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (poseLandmarker.current) {
        poseLandmarker.current.close();
      }
    };
  }, []);

  useEffect(() => {
    if (!isLoaded || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext("2d");

    function renderLoop() {
      if (video.currentTime !== lastVideoTime.current && poseLandmarker.current) {
        lastVideoTime.current = video.currentTime;
        
        // Ensure video is ready
        if (video.videoWidth === 0) {
           animationRef.current = requestAnimationFrame(renderLoop);
           return;
        }

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        const results = poseLandmarker.current.detectForVideo(video, performance.now());
        
        setPoseData(results); // Pass results back to logic
        
        // Draw
        canvasCtx.save();
        canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
        
        if (results.landmarks && results.landmarks.length > 0) {
          const landmarks = results.landmarks[0];
          
          // Draw connecting lines with bright styling
          const connections = PoseLandmarker.POSE_CONNECTIONS;
          canvasCtx.lineWidth = 4;
          canvasCtx.strokeStyle = "#42a5f5";
          
          for (const connection of connections) {
             const from = landmarks[connection.start];
             const to = landmarks[connection.end];
             
             if (from.visibility > 0.6 && to.visibility > 0.6) {
               canvasCtx.beginPath();
               canvasCtx.moveTo(from.x * canvas.width, from.y * canvas.height);
               canvasCtx.lineTo(to.x * canvas.width, to.y * canvas.height);
               canvasCtx.stroke();
             }
          }

          // Draw joints
          canvasCtx.fillStyle = "#ffeb3b";
          for (const landmark of landmarks) {
             if (landmark.visibility > 0.6) {
               canvasCtx.beginPath();
               canvasCtx.arc(landmark.x * canvas.width, landmark.y * canvas.height, 6, 0, 2 * Math.PI);
               canvasCtx.fill();
             }
          }
        }
        canvasCtx.restore();
      }

      animationRef.current = requestAnimationFrame(renderLoop);
    }

    // Start video
    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" }})
      .then(stream => {
        video.srcObject = stream;
        video.play();
        animationRef.current = requestAnimationFrame(renderLoop);
      })
      .catch(err => {
         console.error("Camera access denied", err);
      });

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (video.srcObject) {
         video.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, [isLoaded, videoRef, canvasRef]);

  return { isLoaded, poseData };
}
