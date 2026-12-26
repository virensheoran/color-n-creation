/**
 * Feature-detects WebGL without throwing. Used to decide whether the live 3D
 * hero is worth booting; anything other than a clear yes falls back to the poster.
 */
export function supportsWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}
