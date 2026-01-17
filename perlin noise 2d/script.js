const canvas = document.getElementById("map");
const ctx = canvas.getContext("2d");

const inputRandomSeed = document.getElementById("randomSeed");

//variaveis globais
const chunkSize = 16;
const cellSize = 1;
const mapWidth = Math.floor(canvas.width / cellSize);
const mapHeight = Math.floor(canvas.height / cellSize);

let cameraX = 0;
let cameraY = 0;

let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;

//useRandomSeed checkbox
const savedUseRandomSeed = localStorage.getItem("useRandomSeed");
if (savedUseRandomSeed !== null) {
  inputRandomSeed.checked = savedUseRandomSeed === "true";
} else if (!inputRandomSeed.checked) {
  inputRandomSeed.checked = true;
}

inputRandomSeed.addEventListener("change", () => {
  localStorage.setItem("useRandomSeed", inputRandomSeed.checked);
});

const useRandomSeed = inputRandomSeed.checked;
let seed = 12345;

if (useRandomSeed) {
  seed = Math.floor(Date.now());
}
console.log("Seed:", seed);
const noise = new SimplexNoise(seed);

//escala do ruido
const noiseScale = 0.01;

//construtor das chunks
class Chunk {
  constructor(chunkX, chunkY, size, noiseScale, noise, isLoading = false) {
    this.chunkX = chunkX;
    this.chunkY = chunkY;
    this.size = size;
    this.isLoading = isLoading;

    this.canvas = document.createElement("canvas");
    this.canvas.width = size * cellSize;
    this.canvas.height = size * cellSize;
    this.ctx = this.canvas.getContext("2d");

    if (this.isLoading) {
      this.ctx.fillStyle = "white";
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    } else {
      this.generate(noiseScale, noise);
    }
  }

  //gerador de chunks
  generate(noiseScale, noise) {
    for (let x = 0; x < this.size; x++) {
      for (let y = 0; y < this.size; y++) {
        const worldX = this.chunkX * this.size + x;
        const worldY = this.chunkY * this.size + y;
        const value = noise.noise2D(worldX * noiseScale, worldY * noiseScale);

        if (value < -0.8) this.ctx.fillStyle = "darkblue";
        else if (value < -0.3) this.ctx.fillStyle = "blue";
        else if (value < -0.15) this.ctx.fillStyle = "sandybrown";
        else if (value < 0.4) this.ctx.fillStyle = "green";
        else if (value < 0.7) this.ctx.fillStyle = "darkgreen";
        else if (value < 0.85) this.ctx.fillStyle = "gray";
        else this.ctx.fillStyle = "white";

        this.ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
      }
    }
    this.isLoading = false;
  }
}

//construtor do mundo
class World {
  constructor() {
    this.chunks = new Map();
  }

  //buscar chunks
  getChunk(x, y) {
    const key = `${x},${y}`;
    if (!this.chunks.has(key)) {
      const chunk = new Chunk(x, y, chunkSize, noiseScale, noise, true);
      this.chunks.set(key, chunk);

      requestAnimationFrame(() => {
        chunk.generate(noiseScale, noise);
      });
    }
    return this.chunks.get(key);
  }
}

let world = new World();

//desenhar chunks
function drawChunk(chunk) {
  screenX = (chunk.chunkX * chunk.size - cameraX) * cellSize;
  screenY = (chunk.chunkY * chunk.size - cameraY) * cellSize;

  ctx.drawImage(chunk.canvas, screenX, screenY);
}

//gerar mapa
function generateMap() {
  const startChunkX = Math.floor(cameraX / chunkSize);
  const startChunkY = Math.floor(cameraY / chunkSize);

  const chunksOnScreenX = Math.ceil(mapWidth / chunkSize) + 1;
  const chunksOnScreenY = Math.ceil(mapHeight / chunkSize) + 1;

  for (
    let chunkX = startChunkX;
    chunkX < startChunkX + chunksOnScreenX;
    chunkX++
  ) {
    for (
      let chunkY = startChunkY;
      chunkY < startChunkY + chunksOnScreenY;
      chunkY++
    ) {
      const chunk = world.getChunk(chunkX, chunkY);
      drawChunk(chunk);
    }
  }
}

generateMap();

//controle de camera
addEventListener("mousedown", (e) => {
  isDragging = true;
  canvas.style.cursor = "grabbing";
  dragStartX = e.clientX + cameraX * cellSize;
  dragStartY = e.clientY + cameraY * cellSize;
});

addEventListener("mouseup", (e) => {
  isDragging = false;
});

addEventListener("mousemove", (e) => {
  if (isDragging) {
    cameraX = (dragStartX - e.clientX) / cellSize;
    cameraY = (dragStartY - e.clientY) / cellSize;
  } else {
    return;
  }
});

//loop de renderização
function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  generateMap();
  requestAnimationFrame(render);
}

render();
