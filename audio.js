
// Controls ambient BGM + three effect sounds

const ambientAudio = new Audio('sound/ambient.mp3');
ambientAudio.loop = true;
ambientAudio.volume = 0.6;

const rainAudio = new Audio('sound/rain.mp3');
const fireAudio = new Audio('sound/fire.mp3');
const windAudio = new Audio('sound/wind.mp3');

// Ambient loops continuously; effects play one at a time
rainAudio.loop = true;
fireAudio.loop = true;
windAudio.loop = true;

let currentEffect = null;    // 'rain' | 'fire' | 'wind' | null
let ambientStarted = false;

// Start ambient BGM after the user's first interaction
function startAmbientOnce() {
  if (ambientStarted) return;
  ambientStarted = true;

  ambientAudio.play().catch(err => {
    console.warn('ambient play blocked:', err);
  });
}

// Enables audio playback under browser autoplay rules
document.addEventListener('click', startAmbientOnce, { once: true });

// Stop the currently active effect sound
function stopCurrentEffect() {
  if (currentEffect === 'rain') {
    rainAudio.pause();
    rainAudio.currentTime = 0;
  } else if (currentEffect === 'fire') {
    fireAudio.pause();
    fireAudio.currentTime = 0;
  } else if (currentEffect === 'wind') {
    windAudio.pause();
    windAudio.currentTime = 0;
  }
  currentEffect = null;
}

// Play rain effect
function playRainSound() {
  stopCurrentEffect();
  currentEffect = 'rain';
  rainAudio.play().catch(err => console.warn('rain play error', err));
}

// Play fire effect
function playFireSound() {
  stopCurrentEffect();
  currentEffect = 'fire';
  fireAudio.play().catch(err => console.warn('fire play error', err));
}

// Play wind effect
function playWindSound() {
  stopCurrentEffect();
  currentEffect = 'wind';
  windAudio.play().catch(err => console.warn('wind play error', err));
}

// Make functions available to other scripts
window.playRainSound = playRainSound;
window.playFireSound = playFireSound;
window.playWindSound = playWindSound;
