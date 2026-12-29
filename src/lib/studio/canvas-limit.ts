/** The largest picture an iPhone or iPad can draw, in pixels. A larger one stays blank, without an error. */
const SAFE_AREA = 16_777_216;

function works(width: number, height: number) {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.fillRect(width - 1, height - 1, 1, 1);
    const drawn = ctx.getImageData(width - 1, height - 1, 1, 1).data[3] === 255;
    // Gives the memory back at once: a phone has little of it.
    canvas.width = canvas.height = 0;
    return drawn;
  } catch {
    return false;
  }
}

/** 1 when this device can draw a picture of that size, otherwise how much smaller it has to be. */
export function fitCanvas(width: number, height: number) {
  const [w, h] = [Math.ceil(width), Math.ceil(height)];
  return w * h <= SAFE_AREA || works(w, h) ? 1 : Math.sqrt(SAFE_AREA / (w * h)) * .999;
}
