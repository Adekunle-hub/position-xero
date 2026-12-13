// Surfaces are drawn locally, including the block lettering in the reflection.
export function lettering() {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 384
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'white'
  ctx.scale(5.12, 3.84)
  function path(points, x) {
    ctx.beginPath()
    points.forEach(([a, b]) => ctx.lineTo(x + a * 0.965, b))
    ctx.closePath()
    ctx.fill()
  }
  path(
    [
      [0, 0],
      [30, 0],
      [49, 29],
      [68, 0],
      [98, 0],
      [66, 50],
      [98, 100],
      [68, 100],
      [49, 72],
      [30, 100],
      [0, 100],
      [32, 50],
    ],
    0
  )
  path(
    [
      [0, 0],
      [94, 0],
      [94, 23],
      [31, 23],
      [31, 39],
      [82, 39],
      [82, 61],
      [31, 61],
      [31, 77],
      [94, 77],
      [94, 100],
      [0, 100],
    ],
    102
  )
  path(
    [
      [0, 0],
      [96, 0],
      [96, 61],
      [64, 61],
      [96, 100],
      [57, 100],
      [33, 62],
      [29, 62],
      [29, 100],
      [0, 100],
    ],
    202
  )
  ctx.fillRect(305, 0, 95, 100)
  ctx.clearRect(231, 22, 35, 17)
  ctx.clearRect(331, 22, 43, 56)
  return canvas
}

export function wall() {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  const words = ['WORKS', 'RANKS', 'DESIGN', 'XERO', 'BUILDS']
  const mark = lettering()
  for (let j = 0; j < 4; ++j) {
    for (let i = 0; i < 8; ++i) {
      const x = 256 * i
      const y = 256 * j
      const k = (i * 9 + j * 23) % 11
      ctx.save()
      ctx.beginPath()
      ctx.rect(x + 5, y + 5, 246, 246)
      ctx.clip()
      ctx.fillStyle = ['#040404', '#090909', '#121212', '#191919', '#242424'][k % 5]
      ctx.fillRect(x, y, 256, 256)
      if (k % 2 === 1) {
        ctx.globalAlpha = 0.75
        ctx.strokeStyle = '#010101'
        ctx.lineWidth = 41
        for (let n = 1; n < 7; n++) {
          ctx.beginPath()
          ctx.arc(x + (k % 3 ? 0 : 256), y, 70 * n, 0, Math.PI)
          ctx.stroke()
        }
      } else if (k % 3 === 0) {
        ctx.globalAlpha = 0.09
        ctx.drawImage(mark, x - 380, y, 1160, 256)
      }
      ctx.restore()
    }
    ctx.fillStyle = '#2a2a2a'
    ctx.strokeStyle = '#262626'
    ctx.lineWidth = 3
    ctx.font = '600 104px Arial'
    for (let i = -1; i < 4; ++i) {
      const t = words[(i + 2 * j + 5) % words.length].split('').join(' ')
      const x = i * 512 + ((j * 187) % 512) + 70
      if ((j + i) % 3) ctx.fillText(t, x, 246 * j + 130)
      else ctx.strokeText(t, x, 246 * j + 130)
    }
  }
  return canvas
}

// A small repeatable noise map keeps the glass grain stable between frames.
export function noiseField() {
  let seed = 0x52237
  const data = new Uint8Array(256 * 256)
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    data[i] = seed >>> 24
  }
  return data
}
