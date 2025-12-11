// controls.js

const connectBtn = document.getElementById('connect-arduino');

const rainImgs = [
  document.getElementById('rain1'),
  document.getElementById('rain2'),
  document.getElementById('rain3')
];

const sunImg = document.getElementById('sun');
const clouds = Array.from(document.querySelectorAll('.cloud'));

let port = null;
let reader = null;

// 连接 Arduino
connectBtn.addEventListener('click', async () => {
  try {
    if (!('serial' in navigator)) {
      alert('This browser does not support Web Serial.\n请用 Chrome / Edge 打开。');
      return;
    }

    port = await navigator.serial.requestPort();
    await port.open({ baudRate: 9600 });

    connectBtn.textContent = 'Arduino Connected';
    connectBtn.disabled = true;

    listenToSerial();
  } catch (err) {
    console.error('Failed to connect:', err);
    alert('连接 Arduino 失败，请检查。');
  }
});

// 串口读取
async function listenToSerial() {
  try {
    const textDecoder = new TextDecoderStream();
    const readableStreamClosed = port.readable.pipeTo(textDecoder.writable);
    const readableStream = textDecoder.readable;
    reader = readableStream.getReader();

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (!value) continue;

      const lines = value.split(/\r?\n/);
      lines.forEach(line => {
        const clean = line.trim();
        if (clean) handleSerialLine(clean);
      });
    }
  } catch (err) {
    console.error('Serial read error:', err);
  }
}

function handleSerialLine(line) {
  console.log('Serial:', JSON.stringify(line));

  if (line === 'BTN2') {
    activateRainMode();
  } else if (line === 'BTN3') {
    activateSunMode();
  } else if (line === 'BTN4') {
    activateCloudMode();
  }
}

// ===== 模式切换 =====

// BTN2：下雨
function activateRainMode() {
  console.log('Mode: rain');

  if (!window.appState) window.appState = {};
  window.appState.mode = 'rain';

  // 雨 PNG 显示
  rainImgs.forEach(img => img && img.classList.remove('hidden'));
  // 太阳隐藏
  if (sunImg) sunImg.classList.add('hidden');

  // 云停止并消失
  stopClouds(true);
  if (window.playRainSound) window.playRainSound();
}

// BTN3：太阳 + 树
function activateSunMode() {
  console.log('Mode: sun');

  if (!window.appState) window.appState = {};
  window.appState.mode = 'sun';

  // 雨 PNG 隐藏
  rainImgs.forEach(img => img && img.classList.add('hidden'));

  // 太阳出现
  if (sunImg) sunImg.classList.remove('hidden');

  // 云停止并消失
  stopClouds(true);

  // 树从底部长出来
  if (window.startSunTree) {
    window.startSunTree();
  }
  if (window.playFireSound) window.playFireSound();
}

// BTN4：云动画
function activateCloudMode() {
  console.log('Mode: cloud');

  if (!window.appState) window.appState = {};
  window.appState.mode = 'cloud';

  // 雨 PNG & 太阳隐藏
  rainImgs.forEach(img => img && img.classList.add('hidden'));
  if (sunImg) sunImg.classList.add('hidden');

  // 云出现并开始移动
  startClouds();
  if (window.playWindSound) window.playWindSound();
}

// ===== 云动画控制 =====

// show = 是否需要彻底隐藏（雨/太阳模式时为 true）
function stopClouds(hide = false) {
  clouds.forEach(cloud => {
    if (!cloud) return;
    cloud.classList.remove('cloud-moving');
    cloud.style.animationDuration = '';
    cloud.style.animationDelay = '';
    cloud.style.transform = 'translateX(0)';
    if (hide) {
      cloud.classList.add('hidden');
    }
  });
}

function startClouds() {
  clouds.forEach(cloud => {
    if (!cloud) return;

    // 显示云
    cloud.classList.remove('hidden');
    cloud.classList.add('cloud-moving');

    const duration = 18 + Math.random() * 10; // 18~28s
    const delay = -Math.random() * 10;        // 从中途开始

    cloud.style.animationDuration = duration + 's';
    cloud.style.animationDelay = delay + 's';
  });
}

// ===== 键盘调试（不用 Arduino 也能测试）=====
// 1 = rain, 2 = sun, 3 = cloud
window.addEventListener('keydown', (e) => {
  if (e.key === '1') activateRainMode();   // 模拟 BTN2
  if (e.key === '2') activateSunMode();    // 模拟 BTN3
  if (e.key === '3') activateCloudMode();  // 模拟 BTN4
});
