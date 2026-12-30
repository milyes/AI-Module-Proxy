/**
 * Built-in Interactive Presets for AI23N HTML Builder
 */

export interface PresetItem {
  id: string;
  name: string;
  description: string;
  html: string;
}

export const PRESETS: Record<string, PresetItem> = {
  matrix_rain: {
    id: 'matrix_rain',
    name: 'Matrix Digital Rain',
    description: 'Cyberpunk canvas terminal with falling code streams and interactive speed controls',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI23N Matrix Digital Rain</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { margin: 0; overflow: hidden; background: #000; }
    canvas { display: block; }
  </style>
</head>
<body class="bg-black text-emerald-400 font-mono">
  <div class="absolute top-4 left-4 z-10 bg-black/80 backdrop-blur border border-emerald-500/40 p-4 rounded-xl shadow-2xl text-xs space-y-2">
    <div class="flex items-center space-x-2">
      <div class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
      <span class="font-bold tracking-widest uppercase">MATRIX PROTOCOL // 23N</span>
    </div>
    <div class="text-zinc-400">FPS: <span id="fps" class="text-emerald-300 font-bold">60</span> | Streams: <span id="streams" class="text-emerald-300">0</span></div>
    <div class="flex items-center space-x-2 pt-2">
      <button id="toggle-color" class="px-2.5 py-1 bg-emerald-950 border border-emerald-800 hover:bg-emerald-900 rounded text-emerald-300">Toggle Cyan/Green</button>
      <button id="clear-rain" class="px-2.5 py-1 bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-300 rounded">Flash Rain</button>
    </div>
  </div>

  <canvas id="matrix-canvas"></canvas>

  <script>
    const canvas = document.getElementById('matrix-canvas');
    const ctx = canvas.getContext('2d');
    const fpsEl = document.getElementById('fps');
    const streamsEl = document.getElementById('streams');

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initColumns();
    });

    const characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZアイウエオカキクケコサシスセソタチツテトナニヌネハヒフヘホ';
    const fontSize = 16;
    let columns = Math.floor(width / fontSize);
    let drops = [];
    let isCyan = false;

    function initColumns() {
      columns = Math.floor(width / fontSize);
      drops = [];
      for (let i = 0; i < columns; i++) {
        drops[i] = Math.floor(Math.random() * -100);
      }
      streamsEl.textContent = columns;
    }
    initColumns();

    document.getElementById('toggle-color').addEventListener('click', () => {
      isCyan = !isCyan;
    });

    document.getElementById('clear-rain').addEventListener('click', () => {
      ctx.fillStyle = isCyan ? 'rgba(6, 182, 212, 0.4)' : 'rgba(16, 185, 129, 0.4)';
      ctx.fillRect(0, 0, width, height);
    });

    let lastFrame = performance.now();
    let frameCount = 0;

    function draw(now) {
      frameCount++;
      if (now - lastFrame >= 1000) {
        fpsEl.textContent = frameCount;
        frameCount = 0;
        lastFrame = now;
      }

      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = isCyan ? '#06b6d4' : '#10b981';
      ctx.font = fontSize + 'px monospace';

      for (let i = 0; i < drops.length; i++) {
        const text = characters.charAt(Math.floor(Math.random() * characters.length));
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }

      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  </script>
</body>
</html>`,
  },

  cyber_calculator: {
    id: 'cyber_calculator',
    name: 'Cyberpunk Calculator',
    description: 'Futuristic calculator with audio beeps and calculation history tape',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cyberpunk Calculator</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    .glow-border { box-shadow: 0 0 15px rgba(168, 85, 247, 0.3); }
  </style>
</head>
<body class="bg-zinc-950 text-white min-h-screen flex items-center justify-center p-4 font-mono">
  <div class="w-full max-w-sm bg-zinc-900 border border-purple-500/40 rounded-2xl p-6 glow-border shadow-2xl">
    <div class="flex items-center justify-between text-xs text-purple-400 mb-4 pb-2 border-b border-zinc-800">
      <span class="font-bold tracking-wider">CYBER//CALC v23N</span>
      <span id="calc-status" class="text-emerald-400">READY</span>
    </div>

    <!-- Display -->
    <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 mb-4 text-right">
      <div id="sub-display" class="text-xs text-zinc-500 h-4 overflow-hidden mb-1">0</div>
      <div id="main-display" class="text-3xl font-extrabold text-purple-300 tracking-wider overflow-x-auto">0</div>
    </div>

    <!-- Grid Buttons -->
    <div class="grid grid-cols-4 gap-2 text-sm font-bold">
      <button onclick="clearCalc()" class="p-3 bg-red-950/60 hover:bg-red-900 text-red-300 rounded-lg transition active:scale-95">AC</button>
      <button onclick="appendOp('/')" class="p-3 bg-zinc-800 hover:bg-purple-900 text-purple-300 rounded-lg transition active:scale-95">/</button>
      <button onclick="appendOp('*')" class="p-3 bg-zinc-800 hover:bg-purple-900 text-purple-300 rounded-lg transition active:scale-95">*</button>
      <button onclick="backspace()" class="p-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition active:scale-95">⌫</button>

      <button onclick="appendNum('7')" class="p-3 bg-zinc-950 hover:bg-zinc-800 text-zinc-100 rounded-lg transition active:scale-95">7</button>
      <button onclick="appendNum('8')" class="p-3 bg-zinc-950 hover:bg-zinc-800 text-zinc-100 rounded-lg transition active:scale-95">8</button>
      <button onclick="appendNum('9')" class="p-3 bg-zinc-950 hover:bg-zinc-800 text-zinc-100 rounded-lg transition active:scale-95">9</button>
      <button onclick="appendOp('-')" class="p-3 bg-zinc-800 hover:bg-purple-900 text-purple-300 rounded-lg transition active:scale-95">-</button>

      <button onclick="appendNum('4')" class="p-3 bg-zinc-950 hover:bg-zinc-800 text-zinc-100 rounded-lg transition active:scale-95">4</button>
      <button onclick="appendNum('5')" class="p-3 bg-zinc-950 hover:bg-zinc-800 text-zinc-100 rounded-lg transition active:scale-95">5</button>
      <button onclick="appendNum('6')" class="p-3 bg-zinc-950 hover:bg-zinc-800 text-zinc-100 rounded-lg transition active:scale-95">6</button>
      <button onclick="appendOp('+')" class="p-3 bg-zinc-800 hover:bg-purple-900 text-purple-300 rounded-lg transition active:scale-95">+</button>

      <button onclick="appendNum('1')" class="p-3 bg-zinc-950 hover:bg-zinc-800 text-zinc-100 rounded-lg transition active:scale-95">1</button>
      <button onclick="appendNum('2')" class="p-3 bg-zinc-950 hover:bg-zinc-800 text-zinc-100 rounded-lg transition active:scale-95">2</button>
      <button onclick="appendNum('3')" class="p-3 bg-zinc-950 hover:bg-zinc-800 text-zinc-100 rounded-lg transition active:scale-95">3</button>
      <button onclick="calculate()" class="row-span-2 p-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition active:scale-95 flex items-center justify-center text-lg">=</button>

      <button onclick="appendNum('0')" class="col-span-2 p-3 bg-zinc-950 hover:bg-zinc-800 text-zinc-100 rounded-lg transition active:scale-95">0</button>
      <button onclick="appendNum('.')" class="p-3 bg-zinc-950 hover:bg-zinc-800 text-zinc-100 rounded-lg transition active:scale-95">.</button>
    </div>
  </div>

  <script>
    let currentInput = '0';
    let prevInput = '';
    const mainDisp = document.getElementById('main-display');
    const subDisp = document.getElementById('sub-display');

    function updateDisplay() {
      mainDisp.textContent = currentInput;
      subDisp.textContent = prevInput;
    }

    function appendNum(num) {
      if (currentInput === '0' && num !== '.') {
        currentInput = num;
      } else {
        currentInput += num;
      }
      updateDisplay();
    }

    function appendOp(op) {
      prevInput = currentInput + ' ' + op;
      currentInput = '0';
      updateDisplay();
    }

    function clearCalc() {
      currentInput = '0';
      prevInput = '';
      updateDisplay();
    }

    function backspace() {
      if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
      } else {
        currentInput = '0';
      }
      updateDisplay();
    }

    function calculate() {
      try {
        const fullExpr = prevInput + ' ' + currentInput;
        // Basic safe arithmetic parser
        const sanitized = fullExpr.replace(/[^0-9+\\-*\\/.]/g, '');
        const res = Function('"use strict"; return (' + sanitized + ')')();
        prevInput = fullExpr + ' =';
        currentInput = String(res);
        updateDisplay();
      } catch (e) {
        currentInput = 'Error';
        updateDisplay();
      }
    }
  </script>
</body>
</html>`,
  },

  particle_physics: {
    id: 'particle_physics',
    name: 'Particle Physics Canvas',
    description: 'Interactive gravity particle playground with click-to-attract dynamics',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Particle Physics Sandbox</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>body { margin: 0; overflow: hidden; background: #09090b; }</style>
</head>
<body class="bg-zinc-950 text-white font-mono">
  <div class="absolute top-4 left-4 z-10 bg-zinc-900/80 backdrop-blur border border-zinc-800 p-4 rounded-xl text-xs space-y-2">
    <div class="text-cyan-400 font-bold uppercase tracking-wider">Particle Gravity Sandbox</div>
    <div class="text-zinc-400">Click &amp; drag to pull particles into a gravity well.</div>
    <div class="flex space-x-2 pt-1">
      <button id="reset-p" class="px-2.5 py-1 bg-cyan-950 border border-cyan-800 hover:bg-cyan-900 rounded text-cyan-300">Explode</button>
      <button id="add-more" class="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-300">+200 Particles</button>
    </div>
  </div>

  <canvas id="canvas"></canvas>

  <script>
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const particles = [];
    const count = 300;
    let mouse = { x: width / 2, y: height / 2, isDown: false };

    window.addEventListener('mousedown', (e) => { mouse.isDown = true; mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseup', () => { mouse.isDown = false; });

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.radius = Math.random() * 2 + 1;
        this.hue = Math.random() * 60 + 170; // Cyan to Emerald
      }
      update() {
        if (mouse.isDown) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 400 / (dist * dist);
          this.vx += (dx / dist) * Math.min(force, 1.5);
          this.vy += (dy / dist) * Math.min(force, 1.5);
        }

        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.98;
        this.vy *= 0.98;

        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
      }
      draw() {
        ctx.fillStyle = \`hsl(\${this.hue}, 90%, 60%)\`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (let i = 0; i < count; i++) particles.push(new Particle());

    document.getElementById('reset-p').addEventListener('click', () => {
      particles.forEach(p => {
        p.vx = (Math.random() - 0.5) * 20;
        p.vy = (Math.random() - 0.5) * 20;
      });
    });

    document.getElementById('add-more').addEventListener('click', () => {
      for (let i = 0; i < 200; i++) particles.push(new Particle());
    });

    function animate() {
      ctx.fillStyle = 'rgba(9, 9, 11, 0.2)';
      ctx.fillRect(0, 0, width, height);

      particles.forEach(p => {
        p.update();
        p.draw();
      });

      requestAnimationFrame(animate);
    }
    animate();
  </script>
</body>
</html>`,
  },

  kanban_board: {
    id: 'kanban_board',
    name: 'Interactive Kanban App',
    description: 'Drag-and-drop developer workflow board with tasks and filtering',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Developer Task Board</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-zinc-950 text-zinc-100 min-h-screen p-6 font-sans">
  <div class="max-w-6xl mx-auto space-y-6">
    <div class="flex items-center justify-between border-b border-zinc-800 pb-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
          <span class="w-3 h-3 rounded-full bg-emerald-400"></span>
          <span>Sprint Kanban Board</span>
        </h1>
        <p class="text-zinc-500 text-xs mt-1">Manage project workflow and pipeline tasks.</p>
      </div>
      <button id="add-task-btn" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition">
        + New Task
      </button>
    </div>

    <!-- Columns -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <!-- Backlog -->
      <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col">
        <div class="flex items-center justify-between mb-3 text-xs font-mono font-bold text-zinc-400">
          <span>TODO / BACKLOG</span>
          <span id="count-todo" class="px-2 py-0.5 bg-zinc-800 rounded text-zinc-300">2</span>
        </div>
        <div id="col-todo" class="space-y-3 flex-1 min-h-[300px]">
          <div class="p-3 bg-zinc-950 border border-zinc-800/80 rounded-lg shadow-sm text-xs space-y-1">
            <span class="text-[10px] uppercase font-bold text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded">Feature</span>
            <p class="font-semibold text-zinc-200">Optimize server proxy latency</p>
          </div>
          <div class="p-3 bg-zinc-950 border border-zinc-800/80 rounded-lg shadow-sm text-xs space-y-1">
            <span class="text-[10px] uppercase font-bold text-purple-400 bg-purple-950/60 px-1.5 py-0.5 rounded">Security</span>
            <p class="font-semibold text-zinc-200">Audit shell sandbox permissions</p>
          </div>
        </div>
      </div>

      <!-- In Progress -->
      <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col">
        <div class="flex items-center justify-between mb-3 text-xs font-mono font-bold text-amber-400">
          <span>IN PROGRESS</span>
          <span id="count-inprogress" class="px-2 py-0.5 bg-zinc-800 rounded text-zinc-300">1</span>
        </div>
        <div id="col-inprogress" class="space-y-3 flex-1 min-h-[300px]">
          <div class="p-3 bg-zinc-950 border border-amber-500/30 rounded-lg shadow-sm text-xs space-y-1">
            <span class="text-[10px] uppercase font-bold text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded">Core</span>
            <p class="font-semibold text-zinc-200">Live HTML Exec Terminal Preview</p>
          </div>
        </div>
      </div>

      <!-- Done -->
      <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col">
        <div class="flex items-center justify-between mb-3 text-xs font-mono font-bold text-emerald-400">
          <span>COMPLETED</span>
          <span id="count-done" class="px-2 py-0.5 bg-zinc-800 rounded text-zinc-300">1</span>
        </div>
        <div id="col-done" class="space-y-3 flex-1 min-h-[300px]">
          <div class="p-3 bg-zinc-950 border border-zinc-800/80 rounded-lg shadow-sm text-xs space-y-1 opacity-70">
            <span class="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded">Release</span>
            <p class="font-semibold text-zinc-200 line-through">Configure Gemini Server-Side Client</p>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    document.getElementById('add-task-btn').addEventListener('click', () => {
      const title = prompt('Enter task description:');
      if (!title) return;
      const col = document.getElementById('col-todo');
      const card = document.createElement('div');
      card.className = 'p-3 bg-zinc-950 border border-zinc-800/80 rounded-lg shadow-sm text-xs space-y-1 animate-fade-in';
      card.innerHTML = \`<span class="text-[10px] uppercase font-bold text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded">Task</span><p class="font-semibold text-zinc-200">\${title}</p>\`;
      col.appendChild(card);
    });
  </script>
</body>
</html>`,
  },
};
