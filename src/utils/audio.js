export function speakMsg(text) {
  if (!window.speechSynthesis) return;

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const msg = new SpeechSynthesisUtterance(text);
  
  // Try to find a friendly, energetic voice (e.g., Google US English or Microsoft Zira/Aria)
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(
    (voice) => voice.name.includes("Female") || voice.name.includes("Google") || voice.name.includes("Zira")
  );
  if (preferredVoice) {
    msg.voice = preferredVoice;
  }

  msg.rate = 1.1; // Slightly faster for energy
  msg.pitch = 1.3; // Higher pitch for a "cute" character feel
  msg.volume = 1;

  window.speechSynthesis.speak(msg);
}

const positiveMessages = [
  "Great!",
  "Better!",
  "Keep it up!",
  "You can do it!",
  "Awesome!",
  "Fantastic!",
  "Perfect!"
];

export function speakRandomPositive() {
  const text = positiveMessages[Math.floor(Math.random() * positiveMessages.length)];
  speakMsg(text);
}
