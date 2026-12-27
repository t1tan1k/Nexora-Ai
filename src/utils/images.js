/**
 * Shrinks a picture in the browser before it is sent to the AI: a long side of at most `max` px, JPEG.
 * Returns { data, mime, width, height } with `data` as base64 (no "data:" prefix).
 */
async function shrink(file, max, quality) {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = reject
      el.src = url
    })
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
    const width = Math.max(1, Math.round(img.naturalWidth * scale))
    const height = Math.max(1, Math.round(img.naturalHeight * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff' // transparent PNGs get a white background instead of black
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)
    const dataUrl = canvas.toDataURL('image/jpeg', quality)
    return { data: dataUrl.slice(dataUrl.indexOf(',') + 1), mime: 'image/jpeg', width, height }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** A chat attachment for an image: `data` for the AI (1280 px), `thumb` for the chat history (320 px). */
export async function imageAttachment(file) {
  const [full, thumb] = await Promise.all([shrink(file, 1280, 0.82), shrink(file, 320, 0.7)])
  return {
    kind: 'image',
    name: file.name.slice(0, 80) || 'image.jpg',
    size: Math.round((full.data.length * 3) / 4),
    mime: full.mime,
    data: full.data,
    thumb: thumb.data,
  }
}

export const isImage = (file) =>
  /^image\/(png|jpe?g|webp|gif|heic|heif|bmp|avif)$/i.test(file.type) || /\.(png|jpe?g|webp|gif|heic|heif|bmp|avif)$/i.test(file.name)
