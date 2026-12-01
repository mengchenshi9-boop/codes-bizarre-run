/**
 * Intrinsic pixel sizes of the site's pictures. The <img> width and height
 * attributes read from here so each box is reserved before its bytes arrive
 * (no layout shift while the picture loads).
 */
export const imgDims: Record<string, [number, number]> = {
  "/images/a-bizarre-run-contact.png": [900, 600],
  "/images/a-bizarre-run-dust-band.png": [1880, 1253],
  "/images/a-bizarre-run-gallery-1.png": [800, 534],
  "/images/a-bizarre-run-gallery-2.png": [867, 1300],
  "/images/a-bizarre-run-gallery-3.png": [795, 1300],
  "/images/a-bizarre-run-gallery-4.png": [1880, 1058],
  "/images/a-bizarre-run-gallery-5.png": [800, 533],
  "/images/a-bizarre-run-gallery-6.png": [1880, 1253],
  "/images/a-bizarre-run-game-frame.png": [768, 432],
  "/images/a-bizarre-run-game-icon.png": [512, 512],
  "/images/a-bizarre-run-icon-arrow.png": [800, 534],
  "/images/a-bizarre-run-masthead.png": [800, 533],
  "/images/a-bizarre-run-thumbnail-1.png": [800, 494],
  "/images/a-bizarre-run-thumbnail-2.png": [1880, 1058],
  "/images/a-bizarre-run-track.png": [800, 533],
};
