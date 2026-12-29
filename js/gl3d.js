// =========================================================================
// === TORAHAXE — PETIT MOTEUR 3D (WebGL2, sans bibliothèque) ===
// =========================================================================
// Écrit pour les jeux en 3D de l'application (« Bâtis le Michkan », « La montée à Jérusalem »). Trois morceaux :
//  - Gl3d.mat : les matrices 4 × 4 (en colonnes) et les vecteurs ;
//  - Gl3d.Mesh : fabrique des formes (boîtes aux arêtes adoucies, tubes, formes tournées, étoffes) ;
//  - Gl3d.create(canvas, shaders) : le rendu, dans cet ordre : ombres du soleil, scène, ciel, fumées et flammes, halo lumineux, couleurs finales.
// Aucune image ni modèle à télécharger : tout est calculé. La finesse de l'image baisse d'elle-même quand le téléphone peine (`frame`).
(function (root) {
    'use strict';

    // --- Matrices et vecteurs ----------------------------------------------------------------------------------------------------------------
    const V = {
        sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
        add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
        mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
        dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
        cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
        len: a => Math.hypot(a[0], a[1], a[2]),
        norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
        mix: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
    };
    function multiply(a, b) {
        const o = new Float32Array(16);
        for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
        return o;
    }
    function perspective(fovy, aspect, near, far) {
        const f = 1 / Math.tan(fovy / 2), d = 1 / (near - far);
        return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * d, -1, 0, 0, 2 * far * near * d, 0]);
    }
    function ortho(l, r, b, t, n, f) {
        return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]);
    }
    function lookAt(eye, target, up) {
        const z = V.norm(V.sub(eye, target)), x = V.norm(V.cross(up || [0, 1, 0], z)), y = V.cross(z, x);
        return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, eye), -V.dot(y, eye), -V.dot(z, eye), 1]);
    }
    // Un point du monde → [x, y] dans l'image (0 à 1, y vers le bas) et sa profondeur ; null derrière la caméra.
    function project(vp, p) {
        const w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
        if (w <= 0) return null;
        return [(vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12]) / w * 0.5 + 0.5, 0.5 - (vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13]) / w * 0.5, w];
    }

    // Ce qui est dans l'image : rend une fonction (centre, rayon) → vrai si cette boule peut se voir. `cam` : la caméra de `frame`.
    function frustum(cam, aspect) {
        const f = V.norm(V.sub(cam.target, cam.eye)), r = V.norm(V.cross(f, cam.up || [0, 1, 0])), u = V.cross(r, f), ty = Math.tan(cam.fov / 2) * (1 + Math.abs(cam.shift || 0)), tx = Math.tan(cam.fov / 2) * aspect, ky = Math.hypot(1, ty), kx = Math.hypot(1, tx);
        return (c, radius) => { const d = V.sub(c, cam.eye), z = V.dot(d, f); return z > -radius && Math.abs(V.dot(d, r)) - z * tx < radius * kx && Math.abs(V.dot(d, u)) - z * ty < radius * ky; };
    }

    // --- Les formes ----------------------------------------------------------------------------------------------------------------------------
    // Un sommet : position (3), normale (3), couleur (3), matière (1), retard d'arrivée (1), hauteur ou longueur de tombée (1), coordonnées d'étoffe (2).
    const STRIDE = 14;
    class Mesh {
        constructor() { this.v = []; this.i = []; this.n = 0; this.style([1, 1, 1], 0); }
        // La couleur (linéaire), la matière et le moment d'arrivée de tout ce qui suit.
        style(color, material, delay, drop) { this.color = color; this.material = material; this.delay = delay || 0; this.drop = drop === undefined ? 0 : drop; return this; }
        at(delay, drop) { this.delay = delay; if (drop !== undefined) this.drop = drop; return this; }
        vertex(p, n, u, w) {
            this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], this.color[0], this.color[1], this.color[2], this.material, this.delay, this.drop, u || 0, w || 0);
            return this.n++;
        }
        quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
        // Une boîte de coin [x0, y0, z0] à [x1, y1, z1], arêtes adoucies de `bevel` ; `turn` : rotation autour de la verticale, au milieu.
        box(x0, y0, z0, x1, y1, z1, bevel, turn) {
            const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h = [Math.abs(x1 - x0) / 2, Math.abs(y1 - y0) / 2, Math.abs(z1 - z0) / 2];
            const b = Math.min(bevel || 0, h[0], h[1], h[2]);
            const cs = Math.cos(turn || 0), sn = Math.sin(turn || 0);
            const rot = p => [p[0] * cs + p[2] * sn, p[1], -p[0] * sn + p[2] * cs];
            for (let axis = 0; axis < 3; axis++) for (let side = -1; side <= 1; side += 2) {
                const u = (axis + 1) % 3, w = (axis + 2) % 3;
                const us = b ? [-h[u], -h[u] + b, h[u] - b, h[u]] : [-h[u], h[u]], ws = b ? [-h[w], -h[w] + b, h[w] - b, h[w]] : [-h[w], h[w]];
                const ids = [];
                us.forEach(a => ws.forEach(q => {
                    const p = [0, 0, 0]; p[axis] = side * h[axis]; p[u] = a; p[w] = q;
                    let n = [0, 0, 0]; n[axis] = side;
                    let pos = p;
                    if (b) {
                        const inner = p.map((v, k) => Math.max(-h[k] + b, Math.min(h[k] - b, v)));
                        n = V.norm(V.sub(p, inner));
                        pos = V.add(inner, V.mul(n, b));
                    }
                    ids.push(this.vertex(V.add(c, rot(pos)), rot(n), a, q));
                }));
                const m = ws.length;
                for (let r = 0; r < us.length - 1; r++) for (let s = 0; s < m - 1; s++) this.quad(ids[r * m + s], ids[(r + 1) * m + s], ids[(r + 1) * m + s + 1], ids[r * m + s + 1]);
            }
            return this;
        }
        // Une forme tournée autour de la verticale passant par (cx, cz) : `profile` = [[rayon, hauteur], …] ; `squash` l'aplatit d'est en ouest.
        lathe(cx, cz, profile, segments, squash) {
            const sg = segments || 16, first = this.n, m = profile.length;
            for (let s = 0; s <= sg; s++) {
                const a = s / sg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
                profile.forEach((p, k) => {
                    const q0 = profile[Math.max(0, k - 1)], q1 = profile[Math.min(m - 1, k + 1)];
                    const dr = q1[0] - q0[0], dy = q1[1] - q0[1];
                    this.vertex([cx + ca * p[0] * (squash || 1), p[1], cz + sa * p[0]], V.norm([ca * dy, -dr, sa * dy]), s / sg, p[1]);
                });
            }
            for (let s = 0; s < sg; s++) for (let k = 0; k < m - 1; k++) this.quad(first + s * m + k, first + s * m + k + 1, first + (s + 1) * m + k + 1, first + (s + 1) * m + k);
            return this;
        }
        // Un tube le long d'une suite de points. `radius` : un nombre, ou une fonction de l'avancement (0 à 1).
        tube(points, radius, segments) {
            const sg = segments || 8, first = this.n, m = points.length;
            let last = null;
            points.forEach((p, k) => {
                const dir = V.norm(V.sub(points[Math.min(m - 1, k + 1)], points[Math.max(0, k - 1)]));
                // Le repère du premier anneau suit la courbe jusqu'au bout : s'il tournait d'un coup, le tube se pincerait.
                const kept = last && V.sub(last, V.mul(dir, V.dot(last, dir)));
                const side = kept && V.len(kept) > 0.05 ? V.norm(kept) : V.norm(V.cross(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), up = V.cross(side, dir);
                last = side;
                const r = typeof radius === 'function' ? radius(k / (m - 1)) : radius;
                for (let s = 0; s <= sg; s++) {
                    const a = s / sg * Math.PI * 2, n = V.add(V.mul(side, Math.cos(a)), V.mul(up, Math.sin(a)));
                    this.vertex(V.add(p, V.mul(n, r)), n, k, s / sg);
                }
            });
            for (let k = 0; k < m - 1; k++) for (let s = 0; s < sg; s++) this.quad(first + k * (sg + 1) + s, first + (k + 1) * (sg + 1) + s, first + (k + 1) * (sg + 1) + s + 1, first + k * (sg + 1) + s + 1);
            return this;
        }
        // Une barre droite à bouts fermés.
        rod(a, b, r, segments) {
            const d = V.norm(V.sub(b, a));
            const e = 0.02;
            return this.tube([a, V.add(a, V.mul(d, e)), V.sub(b, V.mul(d, e)), b], t => (t < 0.01 || t > 0.99 ? 0.001 : r), segments);
        }
        ball(x, y, z, r, segments, squash) {
            const p = [], k = 8;
            for (let s = 0; s <= k; s++) p.push([Math.sin(s / k * Math.PI) * r, y - Math.cos(s / k * Math.PI) * r * (squash || 1)]);
            return this.lathe(x, z, p, segments || 12);
        }
        // Une étoffe : f(u, v) → [x, y, z], u et v de 0 à 1 ; `uv(u, v)` : ses coordonnées en coudées, pour les motifs ;
        // `reveal(u, v)` : à quel moment du déroulé ce point apparaît (0 à 1).
        sheet(f, nu, nv, uv, reveal) {
            const first = this.n, e = 1e-3;
            for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
                const u = a / nu, v = b / nv, p = f(u, v);
                const du = V.sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), dv = V.sub(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e)));
                const t = uv ? uv(u, v) : [u, v];
                if (reveal) this.drop = reveal(u, v);
                this.vertex(p, V.norm(V.cross(du, dv)), t[0], t[1]);
            }
            for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const q = first + a * (nv + 1) + b; this.quad(q, q + 1, q + nv + 2, q + nv + 1); }
            return this;
        }
    }

    // --- Le rendu --------------------------------------------------------------------------------------------------------------------------------
    // Renvoie null si l'appareil n'a pas WebGL2. `src` : { common, sceneVs, sceneFs, skyFs, puffVs, puffFs, postFs } (textes GLSL).
    function create(canvas, src) {
        const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
        if (!gl) return null;
        const half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
        gl.getExtension('OES_texture_float_linear');
        const HEAD = '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2DShadow;\n';
        const FULL_VS = 'out vec2 vUv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p;gl_Position=vec4(p*2.-1.,1.,1.);}';

        function program(vs, fs) {
            const p = gl.createProgram();
            [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, text]) => {
                const s = gl.createShader(type);
                gl.shaderSource(s, HEAD + text);
                gl.compileShader(s);
                if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('GLSL : ' + gl.getShaderInfoLog(s));
                gl.attachShader(p, s);
            });
            ['aPos', 'aNor', 'aCol', 'aMat', 'aAnim', 'aUv'].forEach((n, k) => gl.bindAttribLocation(p, k, n));
            gl.linkProgram(p);
            if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('GLSL : ' + gl.getProgramInfoLog(p));
            const u = {};
            const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
            for (let k = 0; k < count; k++) { const info = gl.getActiveUniform(p, k); u[info.name.replace('[0]', '')] = { loc: gl.getUniformLocation(p, info.name), type: info.type, size: info.size }; }
            return { p, u };
        }
        // Pose les valeurs connues du programme ; celles qu'il n'utilise pas sont ignorées.
        function set(prog, values) {
            Object.keys(values).forEach(name => {
                const u = prog.u[name], v = values[name];
                if (!u) return;
                if (u.type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(u.loc, false, v);
                else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.loc, v);
                else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.loc, v);
                else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.loc, v);
                else if (u.type === gl.FLOAT) gl.uniform1f(u.loc, v);
                else gl.uniform1i(u.loc, v);
            });
        }

        const scene = program(src.sceneVs, src.common + src.sceneFs);
        const depth = program(src.sceneVs, 'in float vAppear;void main(){if(vAppear<=0.)discard;}');
        const sky = program(FULL_VS, src.common + src.skyFs);
        const puff = program(src.puffVs, src.common + src.puffFs);
        const down = program(FULL_VS, 'in vec2 vUv;out vec4 o;uniform sampler2D uTex;uniform vec2 uPx;uniform float uCut;void main(){vec3 c=vec3(0.);for(int k=0;k<4;k++){vec2 d=vec2(k%2==0?-1.:1.,k<2?-1.:1.)*uPx;c+=min(texture(uTex,vUv+d).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*max(0.,l-uCut)/max(l,1e-4),1.);}');
        const up = program(FULL_VS, 'in vec2 vUv;out vec4 o;uniform sampler2D uTex;uniform vec2 uPx;void main(){vec3 c=texture(uTex,vUv).rgb*4.;for(int k=0;k<4;k++){vec2 d=vec2(k%2==0?-1.:1.,k<2?-1.:1.)*uPx*1.5;c+=texture(uTex,vUv+d).rgb*2.;}o=vec4(c/12.,1.);}');
        const post = program(FULL_VS, src.postFs);

        const empty = gl.createVertexArray();
        const SHADOW = 2048;
        const shadowTex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, shadowTex);
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
        [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(q => gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]));
        const shadowFb = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
        gl.drawBuffers([gl.NONE]);
        gl.readBuffer(gl.NONE);

        // Les images intermédiaires, refaites quand la taille change.
        const FMT = half ? gl.RGBA16F : gl.RGBA8;
        const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
        let T = null;
        function target(w, h) {
            const tex = gl.createTexture(), fb = gl.createFramebuffer();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texStorage2D(gl.TEXTURE_2D, 1, FMT, w, h);
            [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(q => gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]));
            gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
            return { tex, fb, w, h };
        }
        function targets(w, h) {
            if (T && T.w === w && T.h === h) return;
            if (T) {
                [T.color].concat(T.mips).forEach(t => { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); });
                gl.deleteRenderbuffer(T.rc); gl.deleteRenderbuffer(T.rd); gl.deleteFramebuffer(T.ms);
            }
            T = { w, h, color: target(w, h), mips: [] };
            for (let k = 1; k <= 5; k++) T.mips.push(target(Math.max(2, w >> k), Math.max(2, h >> k)));
            T.rc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, T.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, FMT, w, h);
            T.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, T.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
            T.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms);
            gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, T.rc);
            gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.rd);
        }

        // Envoie une forme à la carte graphique.
        function upload(mesh) {
            const vao = gl.createVertexArray();
            gl.bindVertexArray(vao);
            const points = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, points);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.v), gl.STATIC_DRAW);
            const faces = gl.createBuffer();
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(mesh.i), gl.STATIC_DRAW);
            [[0, 3, 0], [1, 3, 3], [2, 3, 6], [3, 1, 9], [4, 2, 10], [5, 2, 12]].forEach(a => { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, STRIDE * 4, a[2] * 4); });
            gl.bindVertexArray(null);
            return { vao, count: mesh.i.length, points, faces };
        }
        // Remplace les sommets d'une forme déjà envoyée (même nombre, mêmes triangles) : pour une forme qui bouge, comme les fils des tsitsit.
        function refresh(part, v) { gl.bindBuffer(gl.ARRAY_BUFFER, part.points); gl.bufferSubData(gl.ARRAY_BUFFER, 0, v); gl.bindBuffer(gl.ARRAY_BUFFER, null); }
        // Rend la mémoire d'une forme dont on n'a plus besoin.
        function release(part) { if (part) { gl.deleteVertexArray(part.vao); gl.deleteBuffer(part.points); gl.deleteBuffer(part.faces); } }

        // Une image fixe, dont on ne garde que le rouge : quatre fois moins de mémoire (les noms gravés de « La roue de l'année »), sur la troisième place : le rendu ne se sert que des deux premières.
        // `colour` : une image en couleurs (la photo de Tamouz), sur la quatrième place.
        function texture(source, colour) {
            gl.activeTexture(colour ? gl.TEXTURE3 : gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
            if (colour) gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, source); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, source); gl.generateMipmap(gl.TEXTURE_2D);
            [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(q => gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]));
            const sharp = gl.getExtension('EXT_texture_filter_anisotropic'); if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
            gl.activeTexture(gl.TEXTURE0);
        }

        // Les bouffées (fumée, flammes, nuée, poussière) : des carrés tournés vers la caméra. Dix nombres chacune : x, y, z, taille, r, g, b, opacité, genre, hasard.
        const MAX_PUFFS = 700;
        const puffData = new Float32Array(MAX_PUFFS * 10), puffBuffer = gl.createBuffer(), puffVao = gl.createVertexArray();
        gl.bindVertexArray(puffVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, puffBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, puffData.byteLength, gl.DYNAMIC_DRAW);
        [[0, 4, 0], [1, 4, 4], [2, 2, 8]].forEach(a => { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 40, a[2] * 4); gl.vertexAttribDivisor(a[0], 1); });
        gl.bindVertexArray(null);

        function fullscreen(prog, tex, values, fb, w, h) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
            gl.viewport(0, 0, w, h);
            gl.useProgram(prog.p);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, tex);
            set(prog, values);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        // La finesse de l'image : `scale` descend quand les images tardent, remonte (deux fois au plus) quand tout va bien.
        const quality = { scale: 1, slow: 0, fast: 0, avg: 16, frames: 0, retries: 2 };
        function adapt(ms) {
            if (!(ms > 0 && ms < 120) || quality.frames++ < 60) return;     // les premières images attendent les programmes : elles ne disent rien du téléphone
            quality.avg += (ms - quality.avg) * 0.05;
            if (quality.avg > 24) { quality.slow++; quality.fast = 0; } else if (quality.avg < 17.6) { quality.fast++; quality.slow = 0; } else { quality.slow = quality.fast = 0; }
            if (quality.slow > 40 && quality.scale > 0.45) { quality.scale = Math.max(0.45, quality.scale * 0.85); quality.slow = 0; }
            if (quality.fast > 600 && quality.scale < 1 && quality.retries > 0) { quality.scale = Math.min(1, quality.scale / 0.85); quality.fast = 0; quality.retries--; }
        }

        // Dessine une image. `f` : { ms, camera: { eye, target, fov, up }, parts: [{ mesh, t, mode, fade, far, place, gait }], uniforms, light: { dir, center, size, reach }, puffs: [[…10 nombres]], shadows, post }.
        function frame(f) {
            adapt(f.ms);
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const cw = Math.max(2, Math.round(canvas.clientWidth * dpr)), ch = Math.max(2, Math.round(canvas.clientHeight * dpr));
            if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
            // Au plus deux millions de points calculés : au-delà, un téléphone chauffe pour rien.
            const cap = Math.min(1, Math.sqrt(2.0e6 / (cw * ch))) * quality.scale;
            targets(Math.max(2, Math.round(cw * cap / 2) * 2), Math.max(2, Math.round(ch * cap / 2) * 2));
            const aspect = T.w / T.h;
            const proj = perspective(f.camera.fov, aspect, f.camera.near || 0.25, 5200), view = lookAt(f.camera.eye, f.camera.target, f.camera.up);
            proj[9] = -(f.camera.shift || 0);        // décale l'image vers le haut, pour laisser la place aux panneaux du bas
            const vp = multiply(proj, view);
            const L = f.light, reach = L.reach || 200, eye = V.add(L.center, V.mul(L.dir, reach));
            const lightVp = multiply(ortho(-L.size, L.size, -L.size, L.size, reach * 0.1, reach * 2.1), lookAt(eye, L.center, Math.abs(L.dir[1]) > 0.98 ? [1, 0, 0] : [0, 1, 0]));
            const forward = V.norm(V.sub(f.camera.target, f.camera.eye)), right = V.norm(V.cross(forward, f.camera.up || [0, 1, 0])), upv = V.cross(right, forward);
            const tan = Math.tan(f.camera.fov / 2);
            const shared = Object.assign({ uVP: vp, uLightVP: lightVp, uEye: f.camera.eye, uRight: right, uUp: upv, uForward: forward, uTan: [tan * aspect, tan], uShift: f.camera.shift || 0, uShadow: 1, uTexel: 1 / SHADOW }, f.uniforms);

            gl.enable(gl.DEPTH_TEST);
            gl.disable(gl.CULL_FACE);
            gl.disable(gl.BLEND);
            gl.depthMask(true);
            // `place` : où poser la forme [x, y, z, cap] ; `gait` : comment elle marche (lus par les programmes qui les connaissent).
            const STILL = [0, 0, 0, 0];
            const drawParts = (prog, list) => list.forEach(p => { set(prog, { uT: p.t, uMode: p.mode || 0, uFade: p.fade || 0, uPlace: p.place || STILL, uGait: p.gait || STILL }); gl.bindVertexArray(p.mesh.vao); gl.drawElements(gl.TRIANGLES, p.mesh.count, gl.UNSIGNED_INT, 0); });
            if (f.shadows) {
                gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null);
                gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb);
                gl.viewport(0, 0, SHADOW, SHADOW);
                gl.clear(gl.DEPTH_BUFFER_BIT);
                gl.enable(gl.POLYGON_OFFSET_FILL);
                gl.polygonOffset(1.5, 3);
                gl.useProgram(depth.p);
                set(depth, Object.assign({}, shared, { uVP: lightVp }));
                drawParts(depth, f.parts.filter(p => !p.far && !p.noShadow));
                gl.disable(gl.POLYGON_OFFSET_FILL);
            }

            gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms);
            gl.viewport(0, 0, T.w, T.h);
            gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
            gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shadowTex);
            gl.useProgram(scene.p);
            set(scene, shared);
            drawParts(scene, f.parts.filter(p => !p.hidden));   // `hidden` : hors de l'image, la forme ne sert qu'aux ombres
            gl.bindVertexArray(empty);
            gl.depthFunc(gl.LEQUAL);
            gl.depthMask(false);
            gl.useProgram(sky.p);
            set(sky, shared);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            gl.depthFunc(gl.LESS);
            const n = Math.min(MAX_PUFFS, f.puffs.length);
            if (n) {
                const e = f.camera.eye, dist = q => (q[0] - e[0]) * forward[0] + (q[1] - e[1]) * forward[1] + (q[2] - e[2]) * forward[2];
                f.puffs.map(q => [dist(q), q]).sort((a, b) => b[0] - a[0]).slice(0, n).forEach((q, k) => puffData.set(q[1], k * 10));
                gl.enable(gl.BLEND);
                gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
                gl.useProgram(puff.p);
                set(puff, shared);
                gl.bindVertexArray(puffVao);
                gl.bindBuffer(gl.ARRAY_BUFFER, puffBuffer);
                gl.bufferSubData(gl.ARRAY_BUFFER, 0, puffData.subarray(0, n * 10));
                gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
                gl.disable(gl.BLEND);
            }
            gl.depthMask(true);
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms);
            gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.color.fb);
            gl.blitFramebuffer(0, 0, T.w, T.h, 0, 0, T.w, T.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
            gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);

            // Le halo : l'image réduite cinq fois, puis remontée en s'additionnant.
            gl.disable(gl.DEPTH_TEST);
            gl.bindVertexArray(empty);
            let from = T.color;
            T.mips.forEach((m, k) => { fullscreen(down, from.tex, { uTex: 0, uPx: [0.5 / from.w, 0.5 / from.h], uCut: k ? 0 : (f.post.cut || 1) }, m.fb, m.w, m.h); from = m; });
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE);
            for (let k = T.mips.length - 1; k > 0; k--) fullscreen(up, T.mips[k].tex, { uTex: 0, uPx: [1 / T.mips[k].w, 1 / T.mips[k].h] }, T.mips[k - 1].fb, T.mips[k - 1].w, T.mips[k - 1].h);
            gl.disable(gl.BLEND);
            gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.mips[0].tex);
            fullscreen(post, T.color.tex, Object.assign({ uTex: 0, uGlow: 1, uTime: f.uniforms.uTime }, f.post.uniforms), null, cw, ch);
            gl.bindVertexArray(null);
            return vp;
        }

        return { gl, upload, refresh, release, texture, frame, quality, lost: () => gl.isContextLost() };
    }

    root.Gl3d = { V, multiply, perspective, lookAt, project, frustum, Mesh, create };
}(self));
