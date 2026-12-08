import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';

const source = require('../../assets/sounds/complete.mp3');

let player: AudioPlayer | null = null;
let modeReady = false;

async function ensureMode() {
  if (modeReady) return;
  await setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'mixWithOthers',
    shouldPlayInBackground: false,
    allowsRecording: false,
  });
  modeReady = true;
}

export async function playCompleteChime(): Promise<void> {
  try {
    await ensureMode();
    if (!player) player = createAudioPlayer(source);
    await player.seekTo(0);
    player.play();
  } catch {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      playWebFallback();
    }
  }
}

function playWebFallback() {
  const WebKit = (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  const AudioCtx = window.AudioContext ?? WebKit;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const now = ctx.currentTime;
  const tones = [
    { freq: 880, start: 0, dur: 0.16 },
    { freq: 1175, start: 0.14, dur: 0.22 },
  ];
  for (const tone of tones) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = tone.freq;
    gain.gain.setValueAtTime(0.0001, now + tone.start);
    gain.gain.exponentialRampToValueAtTime(0.18, now + tone.start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + tone.start + tone.dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + tone.start);
    osc.stop(now + tone.start + tone.dur + 0.02);
  }
  window.setTimeout(() => void ctx.close(), 600);
}
