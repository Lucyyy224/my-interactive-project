
// p5 sketch for Room 0


// Global state shared with controls.js
window.appState = {
  mode: "none",
  hasTree: false
};

let branches = [];
let raindrops = [];

// Create a full-window canvas and attach it to the DOM
function setup() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  const treeCanvas = createCanvas(w, h);
  treeCanvas.parent('tree-holder');
  strokeCap(ROUND);
}

// Start a new tree from the lower center (triggered on BTN3)
function startSunTree() {
  window.appState.hasTree = true;
  branches = [];

  let startX = width / 2;
  let startY = height * 0.85;
  branches.push(new Branch(startX, startY, -HALF_PI, 0));
}

function draw() {
  // Clear the previous frame
  clear();

  const mode = window.appState.mode;

  // If a tree has been started, always keep drawing it
  if (window.appState.hasTree) {
    drawTree();
  }

  // In rain mode, draw rain on top
  if (mode === "rain") {
    drawRain();
  }
}

// Draw all branches of the tree
function drawTree() {
  for (let b of branches) {
    b.update();
    b.show();
  }
}

// Draw fullscreen rain
function drawRain() {
  // Add a few new raindrops each frame
  for (let i = 0; i < 8; i++) {
    raindrops.push({
      x: random(0, width),
      y: random(-30, 0),
      speed: random(6, 12),
      len: random(15, 30)
    });
  }

  stroke(180, 210, 255, 180);
  strokeWeight(2);

  // Move and draw each drop
  for (let d of raindrops) {
    line(d.x, d.y, d.x, d.y + d.len);
    d.y += d.speed;
  }

  // Remove drops that are off-screen
  raindrops = raindrops.filter(d => d.y < height + 40);
}

// Keep the canvas in sync with window size
function windowResized() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  resizeCanvas(w, h);
}

// ---- Branch class: controls one segment of the tree ----
class Branch {
  constructor(x, y, angle, depth) {
    this.start = createVector(x, y);
    this.angle = angle;
    this.depth = depth;

    this.len = 0;
    this.maxLen = random(40, 90);
    this.growthSpeed = random(0.8, 1.8);

    this.hasBranched = false;
    this.thickness = map(this.depth, 0, 6, 8, 1);

    // Soft blue-gray color that changes with depth
    this.col = color(
      80 + this.depth * 12,
      100 + this.depth * 10,
      150 + this.depth * 20
    );
  }

  // Grow the branch and decide when to split
  update() {
    if (this.len < this.maxLen) {
      this.len += this.growthSpeed;
    } else if (!this.hasBranched && this.depth < 5) {
      this.branchOut();
      this.hasBranched = true;
    }
  }

  // Create two child branches from the end of this branch
  branchOut() {
    let endPos = this.getEndPos();
    let angleOffset1 = random(0.25, 0.5);
    let angleOffset2 = random(-0.5, -0.25);

    branches.push(new Branch(endPos.x, endPos.y, this.angle + angleOffset1, this.depth + 1));
    branches.push(new Branch(endPos.x, endPos.y, this.angle + angleOffset2, this.depth + 1));
  }

  // Get the end point of the current branch
  getEndPos() {
    let dx = cos(this.angle) * this.len;
    let dy = sin(this.angle) * this.len;
    return createVector(this.start.x + dx, this.start.y + dy);
  }

  // Draw the branch and small leaves at the tips
  show() {
    stroke(this.col);
    strokeWeight(this.thickness);

    let endPos = this.getEndPos();
    line(this.start.x, this.start.y, endPos.x, endPos.y);

    // Draw a small leaf on deeper branches
    if (this.len >= this.maxLen && this.depth >= 3) {
      noStroke();
      fill(180, 210, 255, 210);
      ellipse(endPos.x, endPos.y, 6, 10);
    }
  }
}

// Expose to controls.js so BTN3 can trigger the tree
window.startSunTree = startSunTree;
