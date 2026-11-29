/* ARP COFFEE - 3x3 m kiosk concept model (dependency-free WebGL viewer).
   Units are metres. x = right, y = up, z = towards the customer (front). */
(function () {
    'use strict';
    var root = document.getElementById('kiosk3d');
    if (!root) return;
    var canvas = root.querySelector('canvas');
    var gl = null;
    try {
        gl = canvas.getContext('webgl', { antialias: true, alpha: false }) ||
            canvas.getContext('experimental-webgl');
    } catch (e) { gl = null; }
    if (!gl) { root.classList.add('k3d-nogl'); return; }

    /* ---------- colours ---------- */
    function hex(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
    var C = {
        terra: hex('#B44C2E'), orange: hex('#E4572E'), esp: hex('#2F241F'), cream: hex('#F3EADB'),
        sand: hex('#DED1BD'), oak: hex('#C79A6B'), oakD: hex('#9C6B43'), steel: hex('#B9BDC1'),
        black: hex('#222225'), green: hex('#4F7A3A'), green2: hex('#5E8C45'), floor: hex('#BFA98B'),
        white: hex('#F7F4EE'), glass: hex('#9FC3D6'), warm: hex('#FFD9A0'), brown: hex('#3B2A20'),
        pastry: hex('#C98B4A'), roof: hex('#E8DCC6'), pot: hex('#8B4A32')
    };

    /* ---------- geometry batches ---------- */
    function Batch() { this.v = []; }
    Batch.prototype.vert = function (x, y, z, nx, ny, nz, c, a, e, u, v) {
        this.v.push(x, y, z, nx, ny, nz, c[0], c[1], c[2], a, e, u, v);
    };
    Batch.prototype.count = function () { return this.v.length / 13; };

    function quad(b, p0, p1, p2, p3, n, c, a, e) {
        var uv = [[0, 0], [1, 0], [1, 1], [0, 1]], P = [p0, p1, p2, p3], o = [0, 1, 2, 0, 2, 3], i, k;
        for (i = 0; i < 6; i++) { k = o[i]; b.vert(P[k][0], P[k][1], P[k][2], n[0], n[1], n[2], c, a, e, uv[k][0], uv[k][1]); }
    }
    function rotY(x, z, a) { var s = Math.sin(a), co = Math.cos(a); return [x * co + z * s, -x * s + z * co]; }

    /* box: o = {a: alpha, e: emissive, ry: rotation, px, pz: pivot} */
    function box(b, cx, cy, cz, sx, sy, sz, c, o) {
        o = o || {};
        var a = o.a === undefined ? 1 : o.a, e = o.e || 0, ry = o.ry || 0;
        var hx = sx / 2, hy = sy / 2, hz = sz / 2;
        var F = [
            [[hx, -hy, -hz], [hx, -hy, hz], [hx, hy, hz], [hx, hy, -hz], [1, 0, 0]],
            [[-hx, -hy, hz], [-hx, -hy, -hz], [-hx, hy, -hz], [-hx, hy, hz], [-1, 0, 0]],
            [[-hx, hy, -hz], [-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [0, 1, 0]],
            [[-hx, -hy, hz], [-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [0, -1, 0]],
            [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz], [0, 0, 1]],
            [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz], [0, 0, -1]]
        ];
        var ox = cx, oz = cz;
        if (o.px !== undefined) { var r = rotY(cx - o.px, cz - o.pz, ry); ox = o.px + r[0]; oz = o.pz + r[1]; }
        function T(p) { var r2 = rotY(p[0], p[2], ry); return [ox + r2[0], cy + p[1], oz + r2[1]]; }
        for (var i = 0; i < 6; i++) {
            var f = F[i], n = rotY(f[4][0], f[4][2], ry);
            quad(b, T(f[0]), T(f[1]), T(f[2]), T(f[3]), [n[0], f[4][1], n[1]], c, a, e);
        }
    }
    function cylY(b, cx, y0, cz, r, h, c, o) {
        o = o || {};
        var seg = o.seg || 20, r2 = o.r2 === undefined ? r : o.r2, a = o.a === undefined ? 1 : o.a, e = o.e || 0;
        for (var i = 0; i < seg; i++) {
            var t0 = i / seg * Math.PI * 2, t1 = (i + 1) / seg * Math.PI * 2;
            var c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
            var p0 = [cx + r * c0, y0, cz + r * s0], p1 = [cx + r * c1, y0, cz + r * s1];
            var p2 = [cx + r2 * c1, y0 + h, cz + r2 * s1], p3 = [cx + r2 * c0, y0 + h, cz + r2 * s0];
            var uv = [[0, 0], [1, 0], [1, 1], [0, 1]], P = [p0, p1, p2, p3], ord = [0, 1, 2, 0, 2, 3];
            for (var k = 0; k < 6; k++) {
                var q = ord[k], an = (q === 0 || q === 3) ? t0 : t1;
                b.vert(P[q][0], P[q][1], P[q][2], Math.cos(an), 0.2, Math.sin(an), c, a, e, uv[q][0], uv[q][1]);
            }
            var tp = [cx, y0 + h, cz];
            b.vert(tp[0], tp[1], tp[2], 0, 1, 0, c, a, e, 0.5, 0.5);
            b.vert(p3[0], p3[1], p3[2], 0, 1, 0, c, a, e, 0.5, 0.5);
            b.vert(p2[0], p2[1], p2[2], 0, 1, 0, c, a, e, 0.5, 0.5);
        }
    }
    function sphere(b, cx, cy, cz, r, c, o) {
        o = o || {};
        var la = 7, lo = 12, i, j;
        function P(i2, j2) {
            var th = i2 / la * Math.PI, ph = j2 / lo * Math.PI * 2;
            return [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
        }
        for (i = 0; i < la; i++) for (j = 0; j < lo; j++) {
            var A = P(i, j), B2 = P(i + 1, j), C2 = P(i + 1, j + 1), D = P(i, j + 1), pts = [A, B2, C2, A, C2, D];
            for (var k = 0; k < 6; k++) {
                var p = pts[k];
                b.vert(cx + p[0] * r, cy + p[1] * r, cz + p[2] * r, p[0], p[1], p[2], c, 1, 0, 0, 0);
            }
        }
    }
    /* vertical disc (axis x) with uv for a texture; dir = +1 faces +x, -1 faces -x */
    function discX(b, x, cy, cz, r, dir, c) {
        var seg = 32;
        for (var i = 0; i < seg; i++) {
            var t0 = i / seg * Math.PI * 2, t1 = (i + 1) / seg * Math.PI * 2;
            var pts = [[0, 0], [Math.cos(t0), Math.sin(t0)], [Math.cos(t1), Math.sin(t1)]];
            for (var k = 0; k < 3; k++) {
                var py = pts[k][1] * r, pz = pts[k][0] * r;
                var u = dir > 0 ? 0.5 - pz / (2 * r) : 0.5 + pz / (2 * r);
                b.vert(x, cy + py, cz + pz, dir, 0, 0, c, 1, 0, u, 0.5 + py / (2 * r));
            }
        }
    }
    /* flat rectangles with upright uv */
    function rectXY(b, cx, cy, z, w, h, c, nz, a) {
        var s = nz > 0 ? 1 : -1;
        quad(b, [cx - s * w / 2, cy - h / 2, z], [cx + s * w / 2, cy - h / 2, z], [cx + s * w / 2, cy + h / 2, z], [cx - s * w / 2, cy + h / 2, z], [0, 0, nz], c, a === undefined ? 1 : a, 0);
    }
    function rectYZ(b, x, cy, cz, h, d, c, nx) {
        var s = nx > 0 ? -1 : 1;
        quad(b, [x, cy - h / 2, cz - s * d / 2], [x, cy - h / 2, cz + s * d / 2], [x, cy + h / 2, cz + s * d / 2], [x, cy + h / 2, cz - s * d / 2], [nx, 0, 0], c, 1, 0);
    }
    function rectXZ(b, cx, y, cz, w, d, c, rep, a) {
        rep = rep || 1;
        var h = [cx - w / 2, y, cz - d / 2], P = [[cx - w / 2, y, cz + d / 2], [cx + w / 2, y, cz + d / 2], [cx + w / 2, y, cz - d / 2], [cx - w / 2, y, cz - d / 2]];
        var uv = [[0, 0], [rep, 0], [rep, rep], [0, rep]], o = [0, 1, 2, 0, 2, 3];
        for (var k = 0; k < 6; k++) { var q = o[k]; b.vert(P[q][0], P[q][1], P[q][2], 0, 1, 0, c, a === undefined ? 1 : a, 0, uv[q][0], uv[q][1]); }
        return h;
    }

    /* ---------- scene construction ---------- */
    var main = new Batch(), roof = new Batch(), glassB = new Batch(), dims = new Batch();
    var ground = new Batch(), shadow = new Batch();
    var dSign = new Batch(), dMenu = new Batch(), dNetL = new Batch(), dNetF = new Batch(), dRound = new Batch(), dOrder = new Batch();

    var Y0 = 0.12, WT = 2.6;   /* floor top, wall top */

    function build() {
        /* ground + soft shadow */
        rectXZ(ground, 0, 0, 0, 40, 40, [1, 1, 1], 20);
        rectXZ(shadow, 0, 0.004, 0.25, 5.4, 5.6, [1, 1, 1], 1, 1);

        /* platform */
        box(main, 0, Y0 / 2, 0, 3.0, Y0, 3.0, C.floor);

        /* back wall + wood slats outside */
        box(main, 0, Y0 + 1.24, -1.45, 3.0, 2.48, 0.1, C.cream);
        for (var i = 0; i < 34; i++) box(main, -1.4 + i * 0.0848, Y0 + 1.2, -1.535, 0.055, 2.3, 0.07, C.oak);
        /* left wall solid + brand panel decal */
        box(main, -1.45, Y0 + 1.24, 0, 0.1, 2.48, 3.0, C.cream);
        rectYZ(dNetL, -1.502, 1.45, 0, 1.5, 2.8, [1, 1, 1], -1);
        /* right wall with window */
        box(main, 1.45, Y0 + 0.415, 0, 0.1, 0.83, 3.0, C.cream);
        box(main, 1.45, 2.3, 0, 0.1, 0.6, 3.0, C.cream);
        box(main, 1.45, 1.47, -1.25, 0.1, 1.05, 0.5, C.cream);
        box(main, 1.45, 1.47, 1.3, 0.1, 1.05, 0.4, C.cream);
        box(glassB, 1.45, 1.47, 0.1, 0.02, 1.05, 2.2, C.glass, { a: 0.22 });
        box(main, 1.45, 0.96, 0.1, 0.06, 0.04, 2.2, C.black);
        box(main, 1.45, 1.99, 0.1, 0.06, 0.04, 2.2, C.black);
        box(main, 1.45, 1.47, 0.1, 0.04, 1.05, 0.03, C.black);

        /* front: posts, header, counter */
        box(main, -1.35, Y0 + 1.24, 1.45, 0.3, 2.48, 0.1, C.oak);
        box(main, 1.35, Y0 + 1.24, 1.45, 0.3, 2.48, 0.1, C.oak);
        box(main, 0, 2.3, 1.45, 2.4, 0.6, 0.12, C.cream);
        box(main, 0, 2.33, 1.62, 3.0, 0.62, 0.1, C.terra);
        rectXY(dSign, 0, 2.33, 1.672, 2.9, 0.55, [1, 1, 1], 1);
        /* front counter */
        box(main, 0, 0.58, 1.5, 2.4, 0.9, 0.5, C.cream);
        box(main, -0.6, 0.58, 1.765, 1.2, 0.9, 0.03, C.terra);
        box(main, 0.6, 0.58, 1.765, 1.2, 0.9, 0.03, C.cream);
        rectXY(dNetF, 0.6, 0.58, 1.782, 1.15, 0.85, [1, 1, 1], 1);
        box(main, 0, 1.03, 1.52, 2.5, 0.05, 0.62, C.oak);
        box(main, 0, 0.17, 1.78, 2.4, 0.03, 0.02, C.warm, { e: 1 });
        box(main, 0, 0.995, 1.838, 2.45, 0.02, 0.02, C.warm, { e: 1 });

        /* back bar + equipment */
        box(main, 0, Y0 + 0.44, -1.1, 2.7, 0.88, 0.6, C.esp);
        box(main, 0, 1.03, -1.1, 2.8, 0.05, 0.66, C.black);
        box(main, -0.5, 1.31, -1.1, 0.85, 0.5, 0.5, C.steel);
        box(main, -0.5, 1.07, -0.8, 0.7, 0.03, 0.12, C.black);
        for (var g = 0; g < 2; g++) box(main, -0.72 + g * 0.44, 1.2, -0.84, 0.1, 0.1, 0.1, C.black);
        for (var k = 0; k < 2; k++) {
            box(main, 0.35 + k * 0.38, 1.23, -1.1, 0.22, 0.36, 0.26, C.black);
            cylY(main, 0.35 + k * 0.38, 1.41, -1.1, 0.085, 0.24, C.brown);
        }
        /* menu board + shelves */
        box(main, 0, 1.92, -1.38, 1.9, 0.86, 0.04, C.esp);
        rectXY(dMenu, 0, 1.92, -1.357, 1.84, 0.8, [1, 1, 1], 1);
        for (var s = 0; s < 2; s++) {
            var sx = s ? 1.15 : -1.15;
            box(main, sx, 1.5, -1.3, 0.55, 0.04, 0.2, C.oak);
            box(main, sx, 1.95, -1.3, 0.55, 0.04, 0.2, C.oak);
            for (var m = 0; m < 3; m++) cylY(main, sx - 0.15 + m * 0.15, 1.52, -1.3, 0.045, 0.09, C.white);
            sphere(main, sx, 2.05, -1.3, 0.1, C.green2);
            box(main, sx, 2.0, -1.3, 0.1, 0.06, 0.1, C.pot);
        }

        /* counter-top items */
        for (var cu = 0; cu < 3; cu++) cylY(main, -0.95 + cu * 0.0, 1.055 + cu * 0.11, 1.4, 0.045, 0.11, C.white, { r2: 0.05 });
        box(main, 0.05, 1.07, 1.4, 0.34, 0.03, 0.22, C.black);
        box(main, 0.05, 1.17, 1.33, 0.34, 0.22, 0.02, C.black, { a: 1 });
        box(main, 0.85, 1.07, 1.45, 0.8, 0.03, 0.44, C.white);
        box(glassB, 0.85, 1.3, 1.45, 0.78, 0.46, 0.42, C.glass, { a: 0.2 });
        for (var pc = 0; pc < 5; pc++) box(main, 0.62 + pc * 0.115, 1.12, 1.45, 0.08, 0.06, 0.08, C.pastry);
        box(main, 0.5, 1.2, 1.7, 0.3, 0.14, 0.02, C.terra);
        rectXY(dOrder, 0.5, 1.2, 1.712, 0.28, 0.12, [1, 1, 1], 1);

        /* window bar + stools */
        box(main, 1.275, 1.0, 0.1, 0.35, 0.05, 2.0, C.oak);
        box(main, 1.3, 0.55, -0.8, 0.03, 0.9, 0.03, C.black);
        box(main, 1.3, 0.55, 0.9, 0.03, 0.9, 0.03, C.black);
        for (var st = 0; st < 3; st++) {
            var zz = -0.55 + st * 0.62;
            cylY(main, 0.92, Y0, zz, 0.025, 0.7, C.black);
            cylY(main, 0.92, Y0 + 0.69, zz, 0.16, 0.05, C.terra);
            cylY(main, 0.92, Y0, zz, 0.15, 0.015, C.black);
        }

        /* ceiling spots (roof group) + roof */
        box(roof, 0, 2.685, 0.375, 3.3, 0.15, 4.05, C.roof);
        box(roof, 0, 2.68, 2.41, 3.3, 0.15, 0.03, C.esp);
        box(roof, 0, 2.595, 1.95, 3.2, 0.03, 0.9, C.oak);
        for (var sp = 0; sp < 5; sp++) cylY(roof, -1.2 + sp * 0.6, 2.53, 1.95, 0.04, 0.065, C.warm, { e: 1 });
        box(roof, 0, 2.595, -0.15, 3.2, 0.03, 2.4, C.oak);

        /* round hanging sign (right) */
        box(main, 1.6, 2.2, 1.35, 0.3, 0.03, 0.03, C.black);
        box(main, 1.74, 2.06, 1.35, 0.015, 0.2, 0.015, C.black);
        discX(dRound, 1.755, 1.78, 1.35, 0.27, 1, [1, 1, 1]);
        discX(dRound, 1.725, 1.78, 1.35, 0.27, -1, [1, 1, 1]);
        cylY(main, 1.74, 1.78, 1.35, 0.0, 0.0, C.black);

        /* outdoor seating */
        function chair(x, z, ry) {
            var o = { ry: ry, px: x, pz: z };
            box(main, x, 0.46, z, 0.44, 0.04, 0.44, C.black, o);
            box(main, x, 0.72, z - 0.2, 0.44, 0.45, 0.04, C.black, o);
            [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].forEach(function (l) {
                box(main, x + l[0], 0.22, z + l[1], 0.035, 0.44, 0.035, C.black, o);
            });
        }
        cylY(main, -3.0, 0.73, 2.2, 0.36, 0.03, C.oak, { seg: 28 });
        cylY(main, -3.0, 0, 2.2, 0.03, 0.73, C.black);
        cylY(main, -3.0, 0, 2.2, 0.22, 0.02, C.black);
        chair(-3.0, 1.55, Math.PI);
        chair(-3.0, 2.85, 0);

        /* plants */
        function plant(x, z, s) {
            cylY(main, x, 0, z, 0.2 * s, 0.34 * s, C.pot, { r2: 0.16 * s });
            sphere(main, x, 0.62 * s, z, 0.24 * s, C.green);
            sphere(main, x + 0.1 * s, 0.82 * s, z - 0.05 * s, 0.18 * s, C.green2);
            sphere(main, x - 0.1 * s, 0.9 * s, z + 0.06 * s, 0.16 * s, C.green);
        }
        plant(-2.15, 0.3, 1.4);
        plant(2.2, 2.25, 1.2);

        /* dimension guides */
        var T = 0.025, DC = C.orange;
        function line(x0, z0, x1, z1) { box(dims, (x0 + x1) / 2, 0.03, (z0 + z1) / 2, Math.abs(x1 - x0) + T, 0.012, Math.abs(z1 - z0) + T, DC, { e: 1 }); }
        line(-1.5, 2.7, 1.5, 2.7); line(-1.5, 2.6, -1.5, 2.8); line(1.5, 2.6, 1.5, 2.8);
        line(2.05, -1.5, 2.05, 1.5); line(1.95, -1.5, 2.15, -1.5); line(1.95, 1.5, 2.15, 1.5);
        box(dims, -1.95, 1.375, 1.7, T, 2.75, T, DC, { e: 1 });
        box(dims, -1.95, 0.02, 1.7, 0.2, 0.012, T, DC, { e: 1 });
        box(dims, -1.95, 2.75, 1.7, 0.2, 0.012, T, DC, { e: 1 });
    }
    build();

    /* ---------- textures (canvas) ---------- */
    function mkCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    var FONT = 'Kanit, Prompt, "Noto Sans Thai", sans-serif';
    function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

    function drawNet(ctx, w, h, seed, text) {
        ctx.fillStyle = '#F4EBDD'; ctx.fillRect(0, 0, w, h);
        var r = rnd(seed), pts = [], i, j;
        for (i = 0; i < 16; i++) pts.push([r() * w, r() * h]);
        ctx.strokeStyle = 'rgba(180,76,46,.55)'; ctx.lineWidth = Math.max(2, w / 300);
        for (i = 0; i < pts.length; i++) for (j = i + 1; j < pts.length; j++) {
            var dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1];
            if (dx * dx + dy * dy < (w * 0.34) * (w * 0.34)) { ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke(); }
        }
        for (i = 0; i < pts.length; i++) { ctx.fillStyle = (i % 3 === 0) ? '#E4572E' : '#B44C2E'; ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], w / 70, 0, 7); ctx.fill(); }
        if (text) {
            ctx.fillStyle = '#2F241F'; ctx.font = '600 ' + Math.round(h * 0.11) + 'px ' + FONT; ctx.textAlign = 'center';
            ctx.fillText('Connect Possibility', w / 2, h * 0.92);
        }
    }
    var TEX = [
        { b: dSign, w: 1264, h: 240, draw: function (c, w, h) {
            c.fillStyle = '#B44C2E'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#fff';
            c.font = '700 ' + Math.round(h * 0.56) + 'px ' + FONT; c.fillText('ARP COFFEE', w / 2, h * 0.58);
            c.fillStyle = '#F3EADB'; c.font = '400 ' + Math.round(h * 0.2) + 'px ' + FONT; c.fillText('Connect to Possibility', w / 2, h * 0.88);
        } },
        { b: dMenu, w: 1024, h: 444, draw: function (c, w, h) {
            c.fillStyle = '#2B211D'; c.fillRect(0, 0, w, h);
            var cols = ['COFFEE', 'NON-COFFEE', 'ADD-ON'];
            c.textAlign = 'left';
            for (var i = 0; i < 3; i++) {
                var x = 40 + i * 330;
                c.fillStyle = '#F3EADB'; c.font = '600 44px ' + FONT; c.fillText(cols[i], x, 80);
                c.fillStyle = '#E4572E'; c.fillRect(x, 100, 70, 4);
                c.fillStyle = 'rgba(243,234,219,.35)';
                for (var r = 0; r < 5; r++) c.fillRect(x, 150 + r * 58, 200 - (r % 2) * 40, 14);
            }
        } },
        { b: dNetL, w: 1024, h: 548, draw: function (c, w, h) { drawNet(c, w, h, 7, true); } },
        { b: dNetF, w: 768, h: 570, draw: function (c, w, h) { drawNet(c, w, h, 21, false); } },
        { b: dRound, w: 256, h: 256, draw: function (c, w, h) {
            c.fillStyle = '#F7F4EE'; c.fillRect(0, 0, w, h);
            c.fillStyle = '#B44C2E'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.5, 0, 7); c.fill();
            c.fillStyle = '#F7F4EE'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.43, 0, 7); c.fill();
            c.fillStyle = '#B44C2E'; c.textAlign = 'center'; c.font = '700 ' + Math.round(h * 0.3) + 'px ' + FONT; c.fillText('ARP', w / 2, h * 0.57);
            c.font = '500 ' + Math.round(h * 0.13) + 'px ' + FONT; c.fillText('COFFEE', w / 2, h * 0.73);
        } },
        { b: dOrder, w: 256, h: 112, draw: function (c, w, h) {
            c.fillStyle = '#B44C2E'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center';
            c.font = '600 ' + Math.round(h * 0.34) + 'px ' + FONT; c.fillText('ORDER HERE', w / 2, h * 0.62);
        } },
        { b: ground, w: 256, h: 256, repeat: true, draw: function (c, w, h) {
            c.fillStyle = '#E2DBCF'; c.fillRect(0, 0, w, h);
            c.fillStyle = '#D4CCBE'; c.fillRect(0, 0, w, 3); c.fillRect(0, 0, 3, h);
            c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(3, 3, w - 3, 2); c.fillRect(3, 3, 2, h - 3);
        } },
        { b: shadow, w: 256, h: 256, blend: true, draw: function (c, w, h) {
            var g = c.createRadialGradient(w / 2, h / 2, w * 0.18, w / 2, h / 2, w * 0.5);
            g.addColorStop(0, 'rgba(30,20,10,.34)'); g.addColorStop(1, 'rgba(30,20,10,0)');
            c.clearRect(0, 0, w, h); c.fillStyle = g; c.fillRect(0, 0, w, h);
        } }
    ];

    /* ---------- WebGL setup ---------- */
    var VS = 'attribute vec3 aPos;attribute vec3 aNrm;attribute vec4 aCol;attribute float aEm;attribute vec2 aUV;' +
        'uniform mat4 uVP;varying vec3 vN;varying vec4 vC;varying float vE;varying vec2 vUV;varying vec3 vW;' +
        'void main(){vN=aNrm;vC=aCol;vE=aEm;vUV=aUV;vW=aPos;gl_Position=uVP*vec4(aPos,1.0);}';
    var FS = 'precision mediump float;varying vec3 vN;varying vec4 vC;varying float vE;varying vec2 vUV;varying vec3 vW;' +
        'uniform sampler2D uTex;uniform float uUseTex;uniform vec3 uBg;' +
        'void main(){vec3 n=normalize(vN);' +
        'float d=max(dot(n,normalize(vec3(-0.45,0.85,0.55))),0.0);' +
        'float d2=max(dot(n,normalize(vec3(0.7,0.3,-0.4))),0.0);' +
        'vec3 light=vec3(0.50+0.12*n.y)+vec3(0.55,0.52,0.47)*d+vec3(0.10,0.11,0.14)*d2;' +
        'vec4 t=uUseTex>0.5?texture2D(uTex,vUV):vec4(1.0);' +
        'vec3 base=vC.rgb*t.rgb;vec3 col=mix(base*light,base*1.1,vE);' +
        'float f=smoothstep(10.0,17.0,length(vW.xz));col=mix(col,uBg,f);' +
        'gl_FragColor=vec4(col,vC.a*t.a);}';
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { root.classList.add('k3d-nogl'); return; }
    gl.useProgram(prog);
    var loc = {
        pos: gl.getAttribLocation(prog, 'aPos'), nrm: gl.getAttribLocation(prog, 'aNrm'), col: gl.getAttribLocation(prog, 'aCol'),
        em: gl.getAttribLocation(prog, 'aEm'), uv: gl.getAttribLocation(prog, 'aUV'),
        vp: gl.getUniformLocation(prog, 'uVP'), tex: gl.getUniformLocation(prog, 'uTex'),
        use: gl.getUniformLocation(prog, 'uUseTex'), bg: gl.getUniformLocation(prog, 'uBg')
    };
    var BG = hex('#E9E2D6');
    gl.uniform3fv(loc.bg, BG); gl.uniform1i(loc.tex, 0);
    gl.clearColor(BG[0], BG[1], BG[2], 1);
    gl.enable(gl.DEPTH_TEST);

    function upload(b) {
        var buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(b.v), gl.STATIC_DRAW);
        b.buf = buf; b.n = b.count();
    }
    [main, roof, glassB, dims, ground, shadow, dSign, dMenu, dNetL, dNetF, dRound, dOrder].forEach(upload);

    function texFor(t) {
        if (!t.tex) t.tex = gl.createTexture();
        var cv = mkCanvas(t.w, t.h), cx = cv.getContext('2d');
        t.draw(cx, t.w, t.h);
        gl.bindTexture(gl.TEXTURE_2D, t.tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
        var pot = (t.w & (t.w - 1)) === 0 && (t.h & (t.h - 1)) === 0;
        if (pot) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
        else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        var wrap = (t.repeat && pot) ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
        var ext = gl.getExtension('EXT_texture_filter_anisotropic');
        if (ext && pot) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    }
    function buildTextures() { TEX.forEach(texFor); dirty = true; }

    function draw(b, tex, blend) {
        gl.bindBuffer(gl.ARRAY_BUFFER, b.buf);
        var S = 13 * 4;
        gl.enableVertexAttribArray(loc.pos); gl.vertexAttribPointer(loc.pos, 3, gl.FLOAT, false, S, 0);
        gl.enableVertexAttribArray(loc.nrm); gl.vertexAttribPointer(loc.nrm, 3, gl.FLOAT, false, S, 12);
        gl.enableVertexAttribArray(loc.col); gl.vertexAttribPointer(loc.col, 4, gl.FLOAT, false, S, 24);
        gl.enableVertexAttribArray(loc.em); gl.vertexAttribPointer(loc.em, 1, gl.FLOAT, false, S, 40);
        gl.enableVertexAttribArray(loc.uv); gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, S, 44);
        gl.uniform1f(loc.use, tex ? 1 : 0);
        if (tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.tex); }
        if (blend) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); }
        gl.drawArrays(gl.TRIANGLES, 0, b.n);
        if (blend) { gl.disable(gl.BLEND); gl.depthMask(true); }
    }
    function texOf(b) { for (var i = 0; i < TEX.length; i++) if (TEX[i].b === b) return TEX[i]; return null; }

    /* ---------- camera ---------- */
    function mul(a, b) {
        var o = new Float32Array(16);
        for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
            o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
        }
        return o;
    }
    function persp(fovy, asp, n, f) {
        var t = 1 / Math.tan(fovy / 2), m = new Float32Array(16);
        m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m;
    }
    function look(e, t) {
        var zx = e[0] - t[0], zy = e[1] - t[1], zz = e[2] - t[2], zl = Math.hypot(zx, zy, zz); zx /= zl; zy /= zl; zz /= zl;
        var xx = zz, xy = 0, xz = -zx, xl = Math.hypot(xx, xz); xx /= xl; xz /= xl;
        var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
        var m = new Float32Array(16);
        m[0] = xx; m[1] = yx; m[2] = zx; m[4] = xy; m[5] = yy; m[6] = zy; m[8] = xz; m[9] = yz; m[10] = zz;
        m[12] = -(xx * e[0] + xy * e[1] + xz * e[2]); m[13] = -(yx * e[0] + yy * e[1] + yz * e[2]); m[14] = -(zx * e[0] + zy * e[1] + zz * e[2]); m[15] = 1;
        return m;
    }

    var cam = { yaw: 35, pitch: 17, dist: 8.6 }, goal = { yaw: 35, pitch: 17, dist: 8.6 };
    var target = [0, 1.1, 0.25];
    var showRoof = true, showDims = false, auto = true, dirty = true, VP = null, cssW = 1, cssH = 1;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) auto = false;

    var VIEWS = {
        corner: { yaw: 35, pitch: 17, dist: 8.6 }, front: { yaw: 0, pitch: 8, dist: 8.4 },
        side: { yaw: 90, pitch: 8, dist: 8.4 }, top: { yaw: 0, pitch: 84, dist: 9.5 }
    };
    function setView(name) {
        var v = VIEWS[name]; if (!v) return;
        var d = ((v.yaw - cam.yaw + 540) % 360) - 180; goal.yaw = cam.yaw + d; goal.pitch = v.pitch; goal.dist = v.dist;
        auto = false; dirty = true; syncButtons(name);
    }

    function render() {
        var asp = cssW / cssH;
        var yr = cam.yaw * Math.PI / 180, pr = cam.pitch * Math.PI / 180;
        var dd = cam.dist * Math.max(1, Math.min(1.75, 1.45 / asp));
        var eye = [target[0] + dd * Math.sin(yr) * Math.cos(pr), target[1] + dd * Math.sin(pr), target[2] + dd * Math.cos(yr) * Math.cos(pr)];
        VP = mul(persp(38 * Math.PI / 180, asp, 0.5, 80), look(eye, target));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniformMatrix4fv(loc.vp, false, VP);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1, 1); draw(ground, texOf(ground));
        draw(shadow, texOf(shadow), true);
        gl.polygonOffset(0, 0);
        draw(main, null);
        if (showRoof) draw(roof, null);
        gl.polygonOffset(-2, -2);
        [dSign, dMenu, dNetL, dNetF, dRound, dOrder].forEach(function (b) { draw(b, texOf(b)); });
        gl.polygonOffset(0, 0);
        if (showDims) draw(dims, null);
        draw(glassB, null, true);
        placeLabels();
    }

    /* ---------- dimension labels ---------- */
    var labels = [].slice.call(root.querySelectorAll('.k3d-label'));
    var LP = [[0, 0.05, 2.95], [2.3, 0.05, 0], [-1.95, 2.95, 1.7]];
    function placeLabels() {
        for (var i = 0; i < labels.length; i++) {
            var p = LP[i], l = labels[i];
            if (!showDims) { l.style.display = 'none'; continue; }
            var x = VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12], y = VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13],
                w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15];
            if (w <= 0.1) { l.style.display = 'none'; continue; }
            l.style.display = 'block';
            l.style.left = ((x / w * 0.5 + 0.5) * cssW) + 'px';
            l.style.top = ((1 - (y / w * 0.5 + 0.5)) * cssH) + 'px';
        }
    }

    /* ---------- sizing + loop ---------- */
    function resize() {
        var r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
        cssW = Math.max(1, r.width); cssH = Math.max(1, r.height);
        canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr); dirty = true;
    }
    var visible = true, last = 0;
    function frame(t) {
        requestAnimationFrame(frame);
        if (!visible) { last = t; return; }
        var dt = Math.min(50, t - last); last = t;
        if (auto) { goal.yaw += dt * 0.012; cam.yaw = goal.yaw; dirty = true; }
        else {
            var k = 1 - Math.pow(0.001, dt / 1000);
            if (Math.abs(goal.yaw - cam.yaw) + Math.abs(goal.pitch - cam.pitch) + Math.abs(goal.dist - cam.dist) > 0.01) {
                cam.yaw += (goal.yaw - cam.yaw) * k; cam.pitch += (goal.pitch - cam.pitch) * k; cam.dist += (goal.dist - cam.dist) * k; dirty = true;
            }
        }
        if (dirty) { dirty = false; render(); }
    }

    /* ---------- interaction ---------- */
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) {
        drag = { x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType === 'touch' }; auto = false; syncButtons();
        try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
    });
    canvas.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
        goal.yaw -= dx * 0.4; cam.yaw = goal.yaw;
        if (!drag.touch) { goal.pitch = Math.max(3, Math.min(86, goal.pitch + dy * 0.3)); cam.pitch = goal.pitch; }
        dirty = true;
    });
    function end(e) { if (drag && e.pointerId === drag.id) drag = null; }
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('keydown', function (e) {
        var h = true;
        if (e.key === 'ArrowLeft') goal.yaw -= 8; else if (e.key === 'ArrowRight') goal.yaw += 8;
        else if (e.key === 'ArrowUp') goal.pitch = Math.min(86, goal.pitch + 5); else if (e.key === 'ArrowDown') goal.pitch = Math.max(3, goal.pitch - 5);
        else if (e.key === '+' || e.key === '=') goal.dist = Math.max(4.8, goal.dist - 0.8); else if (e.key === '-') goal.dist = Math.min(14, goal.dist + 0.8);
        else h = false;
        if (h) { e.preventDefault(); auto = false; dirty = true; }
    });

    var buttons = [].slice.call(root.querySelectorAll('[data-k3d]'));
    function syncButtons(view) {
        buttons.forEach(function (b) {
            var a = b.getAttribute('data-k3d');
            if (a === 'roof') b.setAttribute('aria-pressed', String(!showRoof));
            else if (a === 'dims') b.setAttribute('aria-pressed', String(showDims));
            else if (VIEWS[a]) b.setAttribute('aria-pressed', String(view === a));
        });
    }
    buttons.forEach(function (b) {
        b.addEventListener('click', function () {
            var a = b.getAttribute('data-k3d');
            if (VIEWS[a]) setView(a);
            else if (a === 'roof') { showRoof = !showRoof; dirty = true; syncButtons(); }
            else if (a === 'dims') { showDims = !showDims; dirty = true; syncButtons(); }
            else if (a === 'zoomin') { goal.dist = Math.max(4.8, goal.dist - 1); auto = false; dirty = true; }
            else if (a === 'zoomout') { goal.dist = Math.min(14, goal.dist + 1); auto = false; dirty = true; }
        });
    });

    /* test/debug hook: ?k3d=roofoff,dims */
    var qs = (location.search.match(/k3d=([^&]+)/) || [])[1] || '';
    if (qs.indexOf('roofoff') > -1) showRoof = false;
    if (qs.indexOf('dims') > -1) showDims = true;
    if (qs.indexOf('still') > -1) auto = false;

    buildTextures();
    resize(); syncButtons('corner');
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; dirty = true; }, { threshold: 0.01 }).observe(root);
    if (document.fonts && document.fonts.load) {
        Promise.all([document.fonts.load('700 100px Kanit'), document.fonts.load('400 40px Kanit')]).then(buildTextures, function () { });
    }
    root.classList.add('k3d-ready');
    requestAnimationFrame(frame);
})();
