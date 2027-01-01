/*
 * Passenger fleet for the main flight page.
 * Meshes are CC0. See assets/custom/LICENSE.md.
 */
(function () {
  "use strict";

  var LIGHT = {
    id: "light",
    name: "Light aircraft",
    blurb: "The original high-wing trainer",
    url: null,
    maxSpd: 92,
    stall: 23,
    rotate: 27,
    landMax: 44,
    cruise: 54,
    thrust: 4.6,
    drag: 0.00105,
    cam: 15.5,
    camMin: 8,
    camMax: 46,
    shadow: 12,
    cockpitY: 1.0,
    wingX: 5.6,
    wingY: 1.9,
    prop: true
  };

  var CRAFT = [
    LIGHT,
    jet("a320", "Airbus A320", "Narrow-body airliner", "assets/custom/a320/model.glb", 42, 28),
    jet("b738", "Boeing 737-800", "Narrow-body airliner", "assets/custom/b738/model.glb", 44, 30),
    jet("b787", "Boeing 787-9", "Long-haul twin jet", "assets/custom/b787/model.glb", 62, 40),
    jet("b744", "Boeing 747-400", "Four-engine jumbo", "assets/custom/b744/model.glb", 72, 46),
    jet("a380", "Airbus A380", "Double-deck airliner", "assets/custom/a380/model.glb", 78, 52)
  ];

  function jet(id, name, blurb, url, cam, shadow) {
    var heavy = id === "b787" || id === "b744" || id === "a380";
    return {
      id: id,
      name: name,
      blurb: blurb,
      url: url,
      maxSpd: heavy ? 158 : 142,
      stall: heavy ? 68 : 60,
      rotate: heavy ? 74 : 66,
      landMax: heavy ? 88 : 80,
      cruise: heavy ? 118 : 108,
      thrust: heavy ? 9.4 : 8.6,
      drag: heavy ? 0.00018 : 0.00022,
      cam: cam,
      camMin: Math.round(cam * 0.55),
      camMax: Math.round(cam * 2.4),
      shadow: shadow,
      cockpitY: heavy ? 4.2 : 2.4,
      wingX: heavy ? 18 : 12,
      wingY: heavy ? 3.2 : 2.2,
      prop: false
    };
  }

  var current = CRAFT[1];
  var meshes = {};
  var pending = {};
  var listeners = [];

  function linearToSrgb(c) {
    if (c <= 0.0031308) return 12.92 * c;
    return 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  }

  function readAccessor(gltf, blob, index) {
    var acc = gltf.accessors[index];
    var view = gltf.bufferViews[acc.bufferView];
    var comps = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[acc.type];
    var ctype = acc.componentType;
    var size = ctype === 5126 || ctype === 5125 ? 4 : ctype === 5123 || ctype === 5122 ? 2 : 1;
    var stride = view.byteStride || comps * size;
    var start = (view.byteOffset || 0) + (acc.byteOffset || 0);
    var out = new Float32Array(acc.count * comps);
    var i, c, o, v;
    for (i = 0; i < acc.count; i++) {
      o = start + i * stride;
      for (c = 0; c < comps; c++) {
        if (ctype === 5126) v = blob.getFloat32(o + c * 4, true);
        else if (ctype === 5125) v = blob.getUint32(o + c * 4, true);
        else if (ctype === 5123) v = blob.getUint16(o + c * 2, true);
        else if (ctype === 5121) v = blob.getUint8(o + c);
        else if (ctype === 5122) v = blob.getInt16(o + c * 2, true);
        else v = blob.getInt8(o + c);
        if (acc.normalized) {
          if (ctype === 5121) v = v / 255;
          else if (ctype === 5123) v = v / 65535;
        }
        out[i * comps + c] = v;
      }
    }
    return out;
  }

  function readIndices(gltf, blob, index, vertexCount) {
    if (index === undefined) {
      var seq = new Uint32Array(vertexCount);
      for (var i = 0; i < vertexCount; i++) seq[i] = i;
      return seq;
    }
    var raw = readAccessor(gltf, blob, index);
    var out = new Uint32Array(raw.length);
    for (var k = 0; k < raw.length; k++) out[k] = raw[k];
    return out;
  }

  function matIdentity() {
    return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  }

  function matMul(a, b) {
    var o = new Array(16);
    for (var c = 0; c < 4; c++) {
      for (var r = 0; r < 4; r++) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
    }
    return o;
  }

  function nodeMatrix(node) {
    if (node.matrix) return node.matrix.slice();
    var t = node.translation || [0, 0, 0];
    var q = node.rotation || [0, 0, 0, 1];
    var s = node.scale || [1, 1, 1];
    var x = q[0], y = q[1], z = q[2], w = q[3];
    var xx = x * x, yy = y * y, zz = z * z;
    var xy = x * y, xz = x * z, yz = y * z;
    var wx = w * x, wy = w * y, wz = w * z;
    return [
      (1 - 2 * (yy + zz)) * s[0], (2 * (xy + wz)) * s[0], (2 * (xz - wy)) * s[0], 0,
      (2 * (xy - wz)) * s[1], (1 - 2 * (xx + zz)) * s[1], (2 * (yz + wx)) * s[1], 0,
      (2 * (xz + wy)) * s[2], (2 * (yz - wx)) * s[2], (1 - 2 * (xx + yy)) * s[2], 0,
      t[0], t[1], t[2], 1
    ];
  }

  function transformPoint(m, x, y, z) {
    return [
      m[0] * x + m[4] * y + m[8] * z + m[12],
      m[1] * x + m[5] * y + m[9] * z + m[13],
      m[2] * x + m[6] * y + m[10] * z + m[14]
    ];
  }

  function transformNormal(m, x, y, z) {
    var nx = m[0] * x + m[4] * y + m[8] * z;
    var ny = m[1] * x + m[5] * y + m[9] * z;
    var nz = m[2] * x + m[6] * y + m[10] * z;
    var len = Math.hypot(nx, ny, nz) || 1;
    return [nx / len, ny / len, nz / len];
  }

  function det3(m) {
    return m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]);
  }

  async function decodeImage(gltf, blob, imageIndex) {
    var image = gltf.images[imageIndex];
    var view = gltf.bufferViews[image.bufferView];
    var bytes = new Uint8Array(blob.buffer, blob.byteOffset + (view.byteOffset || 0), view.byteLength);
    var bmp = await createImageBitmap(new Blob([bytes], { type: image.mimeType || "image/jpeg" }));
    var canvas = document.createElement("canvas");
    canvas.width = bmp.width;
    canvas.height = bmp.height;
    var ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(bmp, 0, 0);
    return { w: bmp.width, h: bmp.height, data: ctx.getImageData(0, 0, bmp.width, bmp.height).data };
  }

  function sample(img, u, v) {
    var x = Math.min(img.w - 1, Math.max(0, Math.floor((u - Math.floor(u)) * img.w)));
    var y = Math.min(img.h - 1, Math.max(0, Math.floor((v - Math.floor(v)) * img.h)));
    var i = (y * img.w + x) * 4;
    return [img.data[i] / 255, img.data[i + 1] / 255, img.data[i + 2] / 255];
  }

  async function loadMesh(url) {
    var res = await fetch(url);
    if (!res.ok) throw new Error("Could not load " + url);
    var buf = await res.arrayBuffer();
    var view = new DataView(buf);
    if (view.getUint32(0, true) !== 0x46546c67) throw new Error(url + " is not a GLB");
    var jsonLen = view.getUint32(12, true);
    var gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jsonLen)));
    var binOffset = 20 + jsonLen + 8;
    var blob = new DataView(buf, binOffset);
    var images = {};
    var materials = gltf.materials || [];
    var mi;
    for (mi = 0; mi < materials.length; mi++) {
      var tex = materials[mi].pbrMetallicRoughness && materials[mi].pbrMetallicRoughness.baseColorTexture;
      if (!tex) continue;
      var source = gltf.textures[tex.index].source;
      if (images[source] === undefined) images[source] = await decodeImage(gltf, blob, source);
    }

    var pos = [], nor = [], col = [], spc = [], dat = [], idx = [];
    var scene = gltf.scenes[gltf.scene || 0];

    function walk(nodeIndex, parent) {
      var node = gltf.nodes[nodeIndex];
      var world = matMul(parent, nodeMatrix(node));
      if (node.mesh !== undefined) addMesh(gltf.meshes[node.mesh], world);
      var kids = node.children || [];
      for (var k = 0; k < kids.length; k++) walk(kids[k], world);
    }

    function addMesh(mesh, world) {
      var flip = det3(world) < 0;
      mesh.primitives.forEach(function (prim) {
        if ((prim.mode || 4) !== 4) return;
        var positions = readAccessor(gltf, blob, prim.attributes.POSITION);
        var normals = prim.attributes.NORMAL !== undefined ? readAccessor(gltf, blob, prim.attributes.NORMAL) : null;
        var uvs = prim.attributes.TEXCOORD_0 !== undefined ? readAccessor(gltf, blob, prim.attributes.TEXCOORD_0) : null;
        var indices = readIndices(gltf, blob, prim.indices, positions.length / 3);
        var mat = materials[prim.material] || {};
        var pbr = mat.pbrMetallicRoughness || {};
        var factor = pbr.baseColorFactor || [1, 1, 1, 1];
        var image = null;
        if (pbr.baseColorTexture) image = images[gltf.textures[pbr.baseColorTexture.index].source];
        var base = pos.length / 3;
        var count = positions.length / 3;
        var i, p, n, color;
        for (i = 0; i < count; i++) {
          p = transformPoint(world, positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
          if (normals) n = transformNormal(world, normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]);
          else n = [0, 1, 0];
          if (image && uvs) color = sample(image, uvs[i * 2], uvs[i * 2 + 1]);
          else color = [linearToSrgb(factor[0]), linearToSrgb(factor[1]), linearToSrgb(factor[2])];
          pos.push(p[0], p[1], p[2]);
          nor.push(n[0], n[1], n[2]);
          col.push(color[0], color[1], color[2]);
          spc.push(image ? 0.28 : 0.42);
          dat.push(0, 0, 0);
        }
        for (i = 0; i < indices.length; i += 3) {
          if (flip) idx.push(base + indices[i], base + indices[i + 2], base + indices[i + 1]);
          else idx.push(base + indices[i], base + indices[i + 1], base + indices[i + 2]);
        }
      });
    }

    (scene.nodes || []).forEach(function (nodeIndex) { walk(nodeIndex, matIdentity()); });
    orient(pos, nor);
    return {
      pos: new Float32Array(pos),
      nor: new Float32Array(nor),
      col: new Float32Array(col),
      spc: new Float32Array(spc),
      dat: new Float32Array(dat),
      idx: new Uint32Array(idx),
      count: idx.length,
      verts: pos.length / 3
    };
  }

  function orient(pos, nor) {
    var i, min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (i = 0; i < pos.length; i += 3) {
      for (var a = 0; a < 3; a++) {
        if (pos[i + a] < min[a]) min[a] = pos[i + a];
        if (pos[i + a] > max[a]) max[a] = pos[i + a];
      }
    }
    var span = max[2] - min[2];
    function width(z0, z1) {
      var lo = Infinity, hi = -Infinity;
      for (var k = 0; k < pos.length; k += 3) {
        if (pos[k + 2] < z0 || pos[k + 2] > z1) continue;
        if (pos[k] < lo) lo = pos[k];
        if (pos[k] > hi) hi = pos[k];
      }
      return hi - lo;
    }
    var noseAtMax = width(max[2] - span * 0.08, max[2]) < width(min[2], min[2] + span * 0.08);
    var cx = (min[0] + max[0]) / 2;
    var cz = (min[2] + max[2]) / 2;
    var dy = -1.15 - min[1];
    for (i = 0; i < pos.length; i += 3) {
      var x = pos[i] - cx;
      var y = pos[i + 1] + dy;
      var z = pos[i + 2] - cz;
      var nx = nor[i], ny = nor[i + 1], nz = nor[i + 2];
      if (noseAtMax) { x = -x; z = -z; nx = -nx; nz = -nz; }
      pos[i] = x; pos[i + 1] = y; pos[i + 2] = z;
      nor[i] = nx; nor[i + 1] = ny; nor[i + 2] = nz;
    }
  }

  function emit() {
    listeners.forEach(function (fn) { fn(current); });
  }

  function ensure(craft) {
    if (!craft.url) return Promise.resolve(null);
    if (meshes[craft.id]) return Promise.resolve(meshes[craft.id]);
    if (!pending[craft.id]) {
      pending[craft.id] = loadMesh(craft.url).then(function (mesh) {
        meshes[craft.id] = mesh;
        return mesh;
      });
    }
    return pending[craft.id];
  }

  function select(id) {
    var next = CRAFT.filter(function (c) { return c.id === id; })[0] || LIGHT;
    current = next;
    emit();
    return ensure(next).then(function () { emit(); return next; });
  }

  window.FableFleet = {
    list: CRAFT,
    light: LIGHT,
    get current() { return current; },
    mesh: function () { return current.url ? meshes[current.id] || null : null; },
    select: select,
    onChange: function (fn) { listeners.push(fn); },
    preload: function () {
      CRAFT.forEach(function (craft) { if (craft.url) ensure(craft).catch(function () {}); });
    }
  };

  select(current.id).catch(function (err) { console.warn(err); });
})();
