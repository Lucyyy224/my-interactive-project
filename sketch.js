// === 全局模式 ===
// "none" | "rain" | "sun" | "cloud"
window.appState = {
  mode: "none",
  hasTree: false
};

let branches = [];
let raindrops = [];

function setup() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  const treeCanvas = createCanvas(w, h);
  treeCanvas.parent('tree-holder');
  strokeCap(ROUND);
}

// 从中间偏下长出一棵树（BTN3 触发）
function startSunTree() {
  window.appState.hasTree = true;
  branches = [];

  let startX = width / 2;
  let startY = height * 0.85;
  branches.push(new Branch(startX, startY, -HALF_PI, 0));
}

function draw() {
  clear();  // 每一帧擦掉之前的内容

  const mode = window.appState.mode;

  // 只要有树，就一直画树（不受 mode 限制）
  if (window.appState.hasTree) {
    drawTree();
  }

  // 下雨模式：在上面叠加雨
  if (mode === "rain") {
    drawRain();
  }
}

// 画树（生长动画）
function drawTree() {
  for (let b of branches) {
    b.update();
    b.show();
  }
}

// 全屏雨
function drawRain() {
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

  for (let d of raindrops) {
    line(d.x, d.y, d.x, d.y + d.len);
    d.y += d.speed;
  }

  raindrops = raindrops.filter(d => d.y < height + 40);
}

function windowResized() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  resizeCanvas(w, h);
}

// ---- Branch 类：你的灰蓝小树 ----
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

    this.col = color(
      80 + this.depth * 12,
      100 + this.depth * 10,
      150 + this.depth * 20
    );
  }

  update() {
    if (this.len < this.maxLen) {
      this.len += this.growthSpeed;
    } else if (!this.hasBranched && this.depth < 5) {
      this.branchOut();
      this.hasBranched = true;
    }
  }

  branchOut() {
    let endPos = this.getEndPos();
    let angleOffset1 = random(0.25, 0.5);
    let angleOffset2 = random(-0.5, -0.25);

    branches.push(new Branch(endPos.x, endPos.y, this.angle + angleOffset1, this.depth + 1));
    branches.push(new Branch(endPos.x, endPos.y, this.angle + angleOffset2, this.depth + 1));
  }

  getEndPos() {
    let dx = cos(this.angle) * this.len;
    let dy = sin(this.angle) * this.len;
    return createVector(this.start.x + dx, this.start.y + dy);
  }

  show() {
    stroke(this.col);
    strokeWeight(this.thickness);

    let endPos = this.getEndPos();
    line(this.start.x, this.start.y, endPos.x, endPos.y);

    if (this.len >= this.maxLen && this.depth >= 3) {
      noStroke();
      fill(180, 210, 255, 210);
      ellipse(endPos.x, endPos.y, 6, 10);
    }
  }
}

// 暴露给 controls.js 用
window.startSunTree = startSunTree;
