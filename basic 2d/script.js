const Map = document.getElementById("map")
const ctx = Map.getContext("2d")

const cellSize = 5

const mapWidth = Math.floor(Map.width / cellSize)
const mapHeight = Math.floor(Map.height / cellSize)

const fillPercent = 50
const smoothness = 10
const border = false

const useRandomSeed = true
let seed = 12345

let map = []

function drawMap() {
  if (map != null) {
    for (let x = 0; x < mapWidth; x++) {
      for (let y = 0; y < mapHeight; y++) {
        if (map[x][y] === 1) {
          ctx.fillStyle = "#000000"
        } else {
          ctx.fillStyle = "#ffffff"
        }

        ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize)
      }
    }
  }
}

function generateMap() {
  map = new Array(mapWidth)
  for (let i = 0; i < mapWidth; i++) {
    map[i] = new Array(mapHeight)
  }

  randomFillMap()
  for (let i = 0; i < smoothness; i++) {
    smoothMap()
  }
}

function randomFillMap() {
  if (useRandomSeed) {
    seed = Math.random().toString()
  }

  //esta usando a lib seedrandom.js
  const PseudoRandom = new Math.seedrandom(seed)
  
  for (let x = 0; x < mapWidth; x++) {
    for (let y = 0; y < mapHeight; y++) {
      if (x === 0 || x === mapWidth - 1 || y === 0 || y === mapHeight - 1) {
        border
          ? (map[x][y] = 1)
          : (map[x][y] = PseudoRandom() * 100 < fillPercent ? 1 : 0)
      } else {
        map[x][y] = PseudoRandom() * 100 < fillPercent ? 1 : 0
      }
    }
  }
}

function smoothMap() {
  let mapClone = map.map((col) => col.slice())

  for (let x = 0; x < mapWidth; x++) {
    for (let y = 0; y < mapHeight; y++) {
      if (
        border &&
        (x === 0 || x === mapWidth - 1 || y === 0 || y === mapHeight - 1)
      ) {
        continue
      }

      let neighborWallTiles = countNeighbor(x, y)
      if (neighborWallTiles > 4) {
        mapClone[x][y] = 1
      } else if (neighborWallTiles < 4) {
        mapClone[x][y] = 0
      }
    }
  }

  map = mapClone
}

function countNeighbor(x, y) {
  let neighborWallTiles = 0
  for (let neighborX = x - 1; neighborX <= x + 1; neighborX++) {
    for (let neighborY = y - 1; neighborY <= y + 1; neighborY++) {
      if (neighborX === x && neighborY === y) continue
      if (
        neighborX < 0 ||
        neighborX >= mapWidth ||
        neighborY < 0 ||
        neighborY >= mapHeight
      ) {
        continue;
      } else if (map[neighborX][neighborY] == 1) {
        neighborWallTiles++
      }
    }
  }
  return neighborWallTiles
}

generateMap()
drawMap()