// room2_controls.js
// 逻辑：连接 Arduino → 收到 BTN3 → 显示 lava 和 sun

const connectBtn = document.getElementById('connect-arduino');

const lavaImg = document.getElementById('lava');
const sun2Img = document.getElementById('sun2');

let port = null;
let reader = null;
let shown = false;   // 只在第一次 BTN3 时触发一次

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

  if (line === 'BTN3') {
    showLavaAndSun();
  }
}

// ----- 显示 lava + sun -----

function showLavaAndSun() {
  if (shown) return;   // 不重复触发
  shown = true;

  if (lavaImg) {
    lavaImg.classList.remove('hidden');
    // 等一帧再改 opacity，触发 CSS transition（淡入）
    requestAnimationFrame(() => {
      lavaImg.style.opacity = '1';
    });
  }

  if (sun2Img) {
    sun2Img.classList.remove('hidden');
    requestAnimationFrame(() => {
      sun2Img.style.opacity = '1';
    });
  }
    // 播放 fire 声音
  if (window.playFireSound) window.playFireSound();

}

// ----- 键盘调试：按数字 2 模拟 BTN3 -----
window.addEventListener('keydown', (e) => {
  if (e.key === '2') {
    showLavaAndSun();
  }
});
