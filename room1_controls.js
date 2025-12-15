
// Handles Arduino input for Room 1
// Starts rain and sea animations on BTN2

//get elements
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
let started = false;   // Only start the animation once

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

  if (line === 'BTN2') {
    startRainAndSea();
  }
}

// ------- Animation logic -------

function startRainAndSea() {
  if (started) return;   // Do nothing if animation already started
  started = true;

  // 1) Show rain images and start fade in/out loop
  rains.forEach((img, index) => {
    if (!img) return;
    img.classList.remove('hidden');

    // Small delay between each image to stagger the appearance
    const delay = index * 0.8; // seconds
    img.style.animation = `rainFade 4s ease-in-out ${delay}s infinite`;
  });

  // 2) Start sea flicker animation after a short delay
  setTimeout(() => {
    seas.forEach((img, index) => {
      if (!img) return;
      img.classList.remove('hidden');

      const delay = index * 0.6;
      img.style.animation = `seaFlicker 3s ease-in-out ${delay}s infinite alternate`;
    });
  }, 4000);

  // Play rain sound if audio helper is available
  if (window.playRainSound) window.playRainSound();
}

// ------- Keyboard debug (test without Arduino) -------
// Press 1 to simulate BTN2
window.addEventListener('keydown', (e) => {
  if (e.key === '1') {
    startRainAndSea();
  }
});
