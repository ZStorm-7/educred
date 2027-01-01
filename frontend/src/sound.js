// Small sounds made in the browser with Web Audio, so there are no files to download.
// They are off until the student turns them on.
const KEY = "educred-sound";
export const SCALE = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];   // notes that sound good together
const SOUNDS = { tap: [[2, 0]], pick: [[4, 0], [6, .07]], go: [[1, 0], [3, .08]], open: [[0, 0], [2, .06], [4, .12]], cheer: [[2, 0], [4, .09], [5, .18], [7, .27]] };

let on = (() => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } })();
let audio = null;

export const soundOn = () => on;
export function setSound(next) {
  on = next;
  try { localStorage.setItem(KEY, next ? "1" : "0"); } catch { /* private window */ }
}

// One soft plucked note, like a thumb piano
export function note(frequency, wait = 0, loud = .09) {
  const Audio = window.AudioContext ?? window.webkitAudioContext;
  if (!Audio) return;
  audio ??= new Audio();
  if (audio.state === "suspended") audio.resume();
  const start = audio.currentTime + wait;
  const tone = audio.createOscillator(), volume = audio.createGain();
  tone.type = "triangle";
  tone.frequency.value = frequency;
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(Math.max(loud, .001), start + .008);
  volume.gain.exponentialRampToValueAtTime(.001, start + .35);
  tone.connect(volume).connect(audio.destination);
  tone.start(start);
  tone.stop(start + .36);
}

// A short rustle of leaves when the plan changes
export function rustle() {
  if (!on) return;
  note(SCALE[0], 0, 0);   // wakes the audio
  if (!audio) return;
  const length = Math.round(audio.sampleRate * .35), buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / length) * Math.PI) * (Math.random() > .6 ? 1 : .2);
  const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), volume = audio.createGain();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = 3200;
  volume.gain.value = .12;
  source.connect(filter).connect(volume).connect(audio.destination);
  source.start();
}

export const play = (name) => { if (on) SOUNDS[name].forEach(([step, wait]) => note(SCALE[step], wait)); };
