'use strict';
const STORIES = [
  'La puerta sigue en pie, aunque ya nadie recuerda qué guardaba.',
  'Los árboles crecieron en círculo, como si aún escucharan una reunión antigua.',
  'Desde aquí los vigías contaban las hogueras del valle cada anochecer.',
  'La piedra está fría incluso al mediodía. Algo se apagó aquí primero.',
  'El santuario miraba a las cumbres: pedían nieve suave y ríos largos.',
  'En el centro del lago, el corazón del valle vuelve a latir.',
  'La última columna. La única que no quiso caer.'
];

function buildRuins(scene) {
  const stone = stoneMaterial();
  stone.flatShading = false;
  const rnd = mulberry32(123);
  const add = (geo, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(geo, stone);
    m.position.set(x, y, z); m.rotation.y = ry;
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x66e8ff, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });

  return SITES.map((s, i) => {
    const y = heightAt(s.x, s.z);
    add(new THREE.CylinderGeometry(6.2, 6.8, 0.5, 14), s.x, y - 0.08, s.z);
    add(new THREE.CylinderGeometry(0.8, 1.1, 1, 8), s.x, y + 0.65, s.z);
    addCollider(s.x, s.z, 1.1, y + 1.2);
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2 + i, x = s.x + Math.sin(a) * 5, z = s.z + Math.cos(a) * 5;
      const whole = rnd() > 0.55, h = whole ? 4.6 : 0.9 + rnd() * 2.2;
      add(new THREE.BoxGeometry(1.15, 0.35, 1.15), x, y + 0.3, z, a);
      add(new THREE.CylinderGeometry(0.4, 0.47, h, 10), x, y + 0.4 + h / 2, z);
      if (whole) add(new THREE.BoxGeometry(1.2, 0.4, 1.2), x, y + 0.6 + h, z, a);
      else {
        const fallen = add(new THREE.CylinderGeometry(0.4, 0.4, 1.6, 10), x + Math.sin(a) * 2, y + 0.4, z + Math.cos(a) * 2, rnd() * 3);
        fallen.rotation.z = Math.PI / 2;
      }
      addCollider(x, z, 0.55, y + 0.4 + h);
    }
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.34),
      new THREE.MeshStandardMaterial({ color: 0x9ff4ff, emissive: 0x2bd4ff, emissiveIntensity: 1.6, roughness: 0.15, metalness: 0.3 }));
    crystal.scale.y = 1.7;
    crystal.position.set(s.x, y + 2, s.z);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 120, 12, 1, true), beamMat);
    beam.position.set(s.x, y + 62, s.z);
    const light = new THREE.PointLight(0x55ddff, 14, 16, 1.6);
    light.position.copy(crystal.position);
    scene.add(crystal, beam, light);
    return { ...s, y, crystal, beam, light, found: false };
  });
}
