// L'Égypte avec ses vraies formes, sans écran : les tests y marchent (comme tests/yearWheelWorld.js pour la roue).
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
let made = null;
module.exports = function egyptGameWorld() {
    if (made) return made;
    const wheel = require('./yearWheelWorld.js')();
    ['egyptGameCore', 'egyptGameScene'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'), { filename: f + '.js' }));
    const E = globalThis.EgyptGameCore, X = globalThis.EgyptGameScene, world = E.world(), faces = {}, times = {};
    Object.keys(X.PLACES).forEach(id => { const m = X.PLACES[id](), t = performance.now(); faces[id] = m.i.length / 3; world.bake(m, 0); times[id] = performance.now() - t; });
    return (made = { wheel, C: wheel.C, E, X, world, faces, times });
};
