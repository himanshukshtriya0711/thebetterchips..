import { isOpen, onOpen } from "./curtain";

/** Phones get smaller pictures, fewer pixels, and start the extras only once the page is open. */
export const onPhone = () => matchMedia("(max-width: 700px)").matches;

/** The picture itself, or on a phone the copy that next/image makes of it. `width` must be one of its sizes: 384, 640, 750, 828, 1080. */
export const fit = (src: string, width: 384 | 640 | 750 | 828 | 1080) => (onPhone() ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75` : src);

/** Right away on a computer, or when the page is shown again; on a phone some time after the curtain has opened. */
export const whenCalm = (after: number) =>
  onPhone() && !isOpen() ? new Promise<void>((go) => { onOpen(() => window.setTimeout(go, after)); }) : Promise.resolve();

export const nextFrame = () => new Promise<void>((go) => { window.setTimeout(go, 16); });

/** Waits for the graphics card without holding up the page, where the browser can do that. */
export async function linked(gl: WebGL2RenderingContext, program: WebGLProgram) {
  const later = gl.getExtension("KHR_parallel_shader_compile") as { COMPLETION_STATUS_KHR: number } | null;
  while (later && !gl.isContextLost() && !gl.getProgramParameter(program, later.COMPLETION_STATUS_KHR)) await nextFrame();
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return true;
  console.error(gl.getProgramInfoLog(program));
  return false;
}
