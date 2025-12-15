
// Handles Arduino input for Room 2



const connectBtn = document.getElementById('connect-arduino');

const lavaImg = document.getElementById('lava');
const sun2Img = document.getElementById('sun2');

let port = null;
let reader = null;
// This flag makes sure the animation only runs once,
// even if BTN3 is sent multiple times from Arduino.
let shown = false;

// Connect to Arduino over Web Serial when the button is clicked
connectBtn.addEventListener('click', async () => {
  try {
    // Check if the browser supports the Web Serial API
    if (!('serial' in navigator)) {
      alert('This browser does not support Web Serial.\nPlease use Chrome or Edge.');
      return;
    }

    // Ask the user to pick a serial port and open it
    port = await navigator.serial.requestPort();
    await port.open({ baudRate: 9600 });

    // Update button state to indicate a successful connection
    connectBtn.textContent = 'Arduino Connected';
    connectBtn.disabled = true;

    // Start reading data from the serial port
    listenToSerial();
  } catch (err) {
    console.error('Connect error:', err);
    alert('Failed to connect to Arduino. Please check USB cable and port.');
  }
});

// Continuously read data from the serial port
async function listenToSerial() {
  try {
    // Convert raw bytes from the serial port into text
    const textDecoder = new TextDecoderStream();
    const readableStreamClosed = port.readable.pipeTo(textDecoder.writable);
    const readableStream = textDecoder.readable;
    reader = readableStream.getReader();

    while (true) {
      // Read one chunk of text
      const { value, done } = await reader.read();
      if (done) break;
      if (!value) continue;

      // Split the text into lines (Arduino usually sends lines ending with \n)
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

// Decide what to do for each line of serial input
function handleSerialLine(line) {
  console.log('Serial:', JSON.stringify(line));

  // In this room we only care about BTN3
  if (line === 'BTN3') {
    showLavaAndSun();
  }
}

// ----- Show lava + sun with a fade-in effect -----

function showLavaAndSun() {
  // If the animation has already been triggered once,
  // do nothing to avoid replaying it.
  if (shown) return;
  shown = true;

  // Handle lava image
  if (lavaImg) {
    // Remove "hidden" so the image becomes visible in the layout
    lavaImg.classList.remove('hidden');

    // Use requestAnimationFrame so the browser has time to apply
    // the "visible" state first, then we change opacity to 1.
    // This ensures the CSS transition for opacity will actually run.
    requestAnimationFrame(() => {
      lavaImg.style.opacity = '1';
    });
  }

  // Handle sun image
  if (sun2Img) {
    sun2Img.classList.remove('hidden');
    requestAnimationFrame(() => {
      sun2Img.style.opacity = '1';
    });
  }

  // If the audio helper exists, start the fire sound effect.
  // This keeps the sound logic in a separate file (audio.js).
  if (window.playFireSound) window.playFireSound();
}

// ----- Keyboard debug: press "2" to simulate BTN3 from Arduino -----
// This allows testing the animation and sound without any hardware connected.
window.addEventListener('keydown', (e) => {
  if (e.key === '2') {
    showLavaAndSun();
  }
});
