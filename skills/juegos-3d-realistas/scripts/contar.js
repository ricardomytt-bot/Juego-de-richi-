/* Cuenta qué se dibuja en un cuadro y en qué pasada. Pégalo en la consola:
   contar(renderer, camara, () => renderer.render(escena, camara)) */
function contar(ren, cam, dibujar) {
  const M = {}, orig = ren.renderBufferDirect;
  ren.renderBufferDirect = function (c, s, g, m, ob) {
    const pasada = m.isMeshDepthMaterial ? 'sombra' : c === cam ? 'vista' : c.isPerspectiveCamera ? 'espejo' : 'post';
    const k = pasada + ' · ' + (ob.name || ob.type) + (ob.isInstancedMesh ? ' ×' + ob.count : '') + ' · ' + (m.name || m.type);
    const n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (ob.isInstancedMesh ? ob.count : g.isInstancedBufferGeometry ? g.instanceCount : 1);
    (M[k] = M[k] || { dibujos: 0, triangulos: 0 }).dibujos++; M[k].triangulos += Math.round(n);
    return orig.apply(this, arguments);
  };
  try { dibujar(); } finally { ren.renderBufferDirect = orig; }
  const f = Object.entries(M).sort((a, b) => b[1].dibujos - a[1].dibujos);
  console.table(Object.fromEntries(f.slice(0, 30)));
  return f.reduce((t, [, v]) => ({ dibujos: t.dibujos + v.dibujos, triangulos: t.triangulos + v.triangulos }), { dibujos: 0, triangulos: 0 });
}
