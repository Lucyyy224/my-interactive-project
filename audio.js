// audio.js
// -----------------------------------
// 统一管理 4 段声音：ambient / rain / fire / wind
// ambient：BGM，一直循环（第一次点击页面后开始）
//  rain / fire / wind：互斥，只会有一个在播放
// -----------------------------------

const ambientAudio = new Audio('sound/ambient.mp3');
ambientAudio.loop = true;
ambientAudio.volume = 0.6;  // 想更小可以改 0.3 之类

const rainAudio  = new Audio('sound/rain.mp3');
const fireAudio  = new Audio('sound/fire.mp3');
const windAudio  = new Audio('sound/wind.mp3');

rainAudio.loop = true;
fireAudio.loop = true;
windAudio.loop = true;

let currentEffect = null;   // 'rain' | 'fire' | 'wind' | null
let ambientStarted = false;

// ---- BGM：第一次用户点击任何地方时开始播放 ----
function startAmbientOnce() {
  if (ambientStarted) return;
  ambientStarted = true;

  ambientAudio.play().catch(err => {
    console.warn('ambient play blocked:', err);
  });
}

// 任何点击都可以触发一次（解决浏览器的自动播放限制）
document.addEventListener('click', startAmbientOnce, { once: true });

// ---- 内部函数：停止当前效果音 ----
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

// ---- 对外暴露的三个函数（别的 js 调用） ----
function playRainSound() {
  stopCurrentEffect();
  currentEffect = 'rain';
  rainAudio.play().catch(err => console.warn('rain play error', err));
}

function playFireSound() {
  stopCurrentEffect();
  currentEffect = 'fire';
  fireAudio.play().catch(err => console.warn('fire play error', err));
}

function playWindSound() {
  stopCurrentEffect();
  currentEffect = 'wind';
  windAudio.play().catch(err => console.warn('wind play error', err));
}

// 挂到 window 上，方便别的文件调用
window.playRainSound  = playRainSound;
window.playFireSound  = playFireSound;
window.playWindSound  = playWindSound;
