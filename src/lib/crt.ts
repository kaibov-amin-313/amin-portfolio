const VERTEX = `
attribute vec2 p;
varying vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }
`

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D tex;
uniform vec2 res, img, focus;
uniform float time, crt, bw, kick;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

vec2 cover(vec2 p) {
  float s = max(res.x / img.x, res.y / img.y);
  vec2 view = res / (img * s);
  return p * view + (1.0 - view) * vec2(focus.x, 1.0 - focus.y);
}

void main() {
  vec2 c = uv * 2.0 - 1.0;
  vec2 bent = c * (1.0 + crt * 0.055 * dot(c.yx, c.yx));
  vec2 p = bent * 0.5 + 0.5;

  float line = floor(p.y * res.y / 3.0);
  float tear = step(0.985 - kick * 0.25, hash(vec2(line * 0.07, floor(time * 12.0))));
  p.x += crt * tear * (0.002 + kick * 0.03) * (hash(vec2(line, time)) - 0.5);

  vec2 off = vec2(crt * (0.0011 + 0.0022 * dot(c, c) + kick * 0.006), 0.0);
  vec3 col = vec3(
    texture2D(tex, cover(p + off)).r,
    texture2D(tex, cover(p)).g,
    texture2D(tex, cover(p - off)).b
  );

  float scan = 0.5 + 0.5 * sin(gl_FragCoord.y * 2.0944);
  col *= 1.0 - crt * 0.2 * scan;
  float band = smoothstep(0.16, 0.0, abs(fract(p.y + time * 0.05) - 0.5));
  col *= 1.0 + crt * 0.1 * band;
  col += crt * (hash(gl_FragCoord.xy + time) - 0.5) * (0.035 + kick * 0.08);
  col *= 1.0 + crt * 0.1;

  vec2 edge = smoothstep(vec2(0.0), vec2(0.02), p) * smoothstep(vec2(0.0), vec2(0.02), 1.0 - p);
  col *= mix(1.0, edge.x * edge.y, crt);
  col = mix(col, vec3(dot(col, vec3(0.299, 0.587, 0.114))), bw);
  gl_FragColor = vec4(col, 1.0);
}
`

export type Screen = {
  setImage: (img: HTMLImageElement) => void
  render: (opts: { time: number; crt: boolean; bw: boolean; kick: number }) => void
}

/** The hero portrait on a CRT. Returns null when WebGL is unavailable, so the caller can use 2D instead. */
export function createScreen(canvas: HTMLCanvasElement, focus: { x: number; y: number }): Screen | null {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true })
  if (!gl) return null

  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, source)
    gl.compileShader(s)
    return s
  }
  const program = gl.createProgram()!
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT))
  gl.bindAttribLocation(program, 0, 'p')
  gl.linkProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.useProgram(program)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

  const u = Object.fromEntries(['res', 'img', 'focus', 'time', 'crt', 'bw', 'kick'].map((n) => [n, gl.getUniformLocation(program, n)]))
  let size: [number, number] | null = null

  return {
    setImage(img) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
      size = [img.naturalWidth, img.naturalHeight]
    },
    render({ time, crt, bw, kick }) {
      if (!size) return
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(u.res, canvas.width, canvas.height)
      gl.uniform2f(u.img, size[0], size[1])
      gl.uniform2f(u.focus, focus.x, focus.y)
      gl.uniform1f(u.time, time)
      gl.uniform1f(u.crt, crt ? 1 : 0)
      gl.uniform1f(u.bw, bw ? 1 : 0)
      gl.uniform1f(u.kick, kick)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
