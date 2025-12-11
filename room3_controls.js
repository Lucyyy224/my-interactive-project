// room3_controls.js
// 功能：连接 Arduino → 收到 BTN4 → 让云开始左右移动（像 room0）

const connectBtn = document.getElementById('connect-arduino');

// 所有云（room3）
const clouds3 = [
  document.getElementById('cloud1-3'),
  document.getElementById('cloud2-3'),
  document.getElementById('cloud3-3'),
  document.getElementById('cloud4-3'),
  document.getElementById('cloud5-3'),
  document.getElementById('cloud6-3')
];

let port = null;
let reader = null;
let cloudsStarted = false;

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
    console.error('Connect error:', err);
    alert('连接 Arduino 失败，请检查 USB 线和端口。');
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

  if (line === 'BTN4') {
    startCloudsRoom3();
  }
}

// ---------- 云动画 ----------

function startCloudsRoom3() {
  if (cloudsStarted) return;  // 只启动一次就够了
  cloudsStarted = true;

  clouds3.forEach(cloud => {
    if (!cloud) return;

    cloud.classList.add('cloud3-moving');

    // 随机速度（18~30 秒跑完一趟）
    const duration = 18 + Math.random() * 12;
    // 随机起点（负 delay = 从动画中途开始，看起来更自然）
    const delay = -Math.random() * duration;

    cloud.style.animationDuration = duration + 's';
    cloud.style.animationDelay = delay + 's';
  });
  if (window.playWindSound) window.playWindSound();
}

// ---------- 键盘调试：按 3 键模拟 BTN4 ----------

window.addEventListener('keydown', (e) => {
  if (e.key === '3') {
    startCloudsRoom3();
  }
});
