

const connectBtn = document.getElementById('connect-arduino');

// All cloud images in Room 3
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
let cloudsStarted = false;   // Make sure we only start the animation once

// Connect to Arduino over Web Serial
connectBtn.addEventListener('click', async () => {
  try {
    if (!('serial' in navigator)) {
      alert('This browser does not support Web Serial.\nPlease use Chrome or Edge.');
      return;
    }

    port = await navigator.serial.requestPort();
    await port.open({ baudRate: 9600 });

    connectBtn.textContent = 'Arduino Connected';
    connectBtn.disabled = true;

    listenToSerial();
  } catch (err) {
    console.error('Connect error:', err);
    alert('Failed to connect to Arduino. Please check USB cable and port.');
  }
});

// Read data from the serial port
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

// Handle one line of serial input
function handleSerialLine(line) {
  console.log('Serial:', JSON.stringify(line));

  if (line === 'BTN4') {
    startCloudsRoom3();
  }
}

// ---------- Cloud animation ----------

function startCloudsRoom3() {
  // If clouds are already moving, do nothing
  if (cloudsStarted) return;
  cloudsStarted = true;

  clouds3.forEach(cloud => {
    if (!cloud) return;

    // Add CSS class that defines the horizontal movement
    cloud.classList.add('cloud3-moving');

    // Random speed: 18–30 seconds for one loop
    const duration = 18 + Math.random() * 12;

    // Random start offset so clouds don't move in sync
    // Negative delay makes the animation start in the middle
    const delay = -Math.random() * duration;

    cloud.style.animationDuration = duration + 's';
    cloud.style.animationDelay = delay + 's';
  });

  // Play wind sound if available
  if (window.playWindSound) window.playWindSound();
}

// ---------- Keyboard debug: press "3" to simulate BTN4 ----------

window.addEventListener('keydown', (e) => {
  if (e.key === '3') {
    startCloudsRoom3();
  }
});
