
// Handles Arduino input and scene state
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
    console.error('Failed to connect:', err);
    alert('Failed to connect to Arduino. Please check the cable and board.');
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

  if (line === 'BTN2') {
    activateRainMode();
  } else if (line === 'BTN3') {
    activateSunMode();
  } else if (line === 'BTN4') {
    activateCloudMode();
  }
}

// ===== Mode switching =====

// BTN2: rain mode
function activateRainMode() {
  console.log('Mode: rain');

  if (!window.appState) window.appState = {};
  window.appState.mode = 'rain';

  // Show rain images
  rainImgs.forEach(img => img && img.classList.remove('hidden'));
  // Hide sun
  if (sunImg) sunImg.classList.add('hidden');

  // Stop and hide clouds
  stopClouds(true);

  // Play rain sound
  if (window.playRainSound) window.playRainSound();
}

// BTN3: sun + tree mode
function activateSunMode() {
  console.log('Mode: sun');

  if (!window.appState) window.appState = {};
  window.appState.mode = 'sun';

  // Hide rain images
  rainImgs.forEach(img => img && img.classList.add('hidden'));

  // Show sun
  if (sunImg) sunImg.classList.remove('hidden');

  // Stop and hide clouds
  stopClouds(true);

  // Start tree animation (if defined)
  if (window.startSunTree) {
    window.startSunTree();
  }

  // Play fire sound
  if (window.playFireSound) window.playFireSound();
}

// BTN4: cloud mode
function activateCloudMode() {
  console.log('Mode: cloud');

  if (!window.appState) window.appState = {};
  window.appState.mode = 'cloud';

  // Hide rain images and sun
  rainImgs.forEach(img => img && img.classList.add('hidden'));
  if (sunImg) sunImg.classList.add('hidden');

  // Show and animate clouds
  startClouds();

  // Play wind sound
  if (window.playWindSound) window.playWindSound();
}

// ===== Cloud animation control =====

// Stop cloud animation; hide if hide=true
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

// Start cloud animation with random speed and offset
function startClouds() {
  clouds.forEach(cloud => {
    if (!cloud) return;

    cloud.classList.remove('hidden');
    cloud.classList.add('cloud-moving');

    const duration = 18 + Math.random() * 10; // 18–28s
    const delay = -Math.random() * 10;        // start in the middle of the loop

    cloud.style.animationDuration = duration + 's';
    cloud.style.animationDelay = delay + 's';
  });
}

// ===== Keyboard debug (for testing without Arduino) =====
// 1 = rain, 2 = sun, 3 = cloud
window.addEventListener('keydown', (e) => {
  if (e.key === '1') activateRainMode();   // simulate BTN2
  if (e.key === '2') activateSunMode();    // simulate BTN3
  if (e.key === '3') activateCloudMode();  // simulate BTN4
});
