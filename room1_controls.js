// room1_controls.js

const connectBtn = document.getElementById('connect-arduino');

const rains = [
  document.getElementById('rain1'),
  document.getElementById('rain2'),
  document.getElementById('rain3')
];

const seas = [
  document.getElementById('sea1'),
  document.getElementById('sea2'),
  document.getElementById('sea3'),
  document.getElementById('sea4'),
  document.getElementById('sea5')
];

let port = null;
let reader = null;
let started = false;   // 只在第一次按 BTN2 时启动一次动画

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

  if (line === 'BTN2') {
    startRainAndSea();
  }
}

// ------- 动画逻辑 -------

function startRainAndSea() {
  if (started) return;   // 已经启动过就不重复
  started = true;

  // 1) rain1-3 逐渐显示 + 循环淡入淡出
  rains.forEach((img, index) => {
    if (!img) return;
    img.classList.remove('hidden');
    // 每张图有一点延迟（stagger），看起来是“逐渐出现”
    const delay = index * 0.8; // 秒
    img.style.animation = `rainFade 4s ease-in-out ${delay}s infinite`;
  });

  // 2) 过一会儿再启动 sea1-5 的闪烁
  //    可以根据你想要的节奏调整时间，这里是 4 秒后开始
  setTimeout(() => {
    seas.forEach((img, index) => {
      if (!img) return;
      img.classList.remove('hidden');
      const delay = index * 0.6;
      img.style.animation = `seaFlicker 3s ease-in-out ${delay}s infinite alternate`;
    });
  }, 4000);
  if (window.playRainSound) window.playRainSound();
}

// ------- 键盘调试（不用 Arduino 也能看效果）-------
// 按 1 键模拟按下 BTN2
window.addEventListener('keydown', (e) => {
  if (e.key === '1') {
    startRainAndSea();
  }
});
