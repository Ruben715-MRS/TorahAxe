// Le monde de « La roue de l'année » avec ses vraies formes, sans écran : les tests marchent dans le décor que l'on voit.
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
let made = null;
module.exports = function yearWheelWorld() {
    if (made) return made;
    globalThis.self = globalThis;
    ['mishkanCore', 'mishkanGameCore', 'gl3d', 'mishkanGameScene', 'aliyaGameCore', 'aliyaGameScene', 'kippurGameCore', 'kippurGameScene', 'seaGameCore', 'seaGameScene', 'sinaiGameCore', 'sinaiGameScene', 'yearWheelCore', 'yearWheelQuests', 'yearWheelWonders', 'yearWheelScene', 'yearWheelMonths', 'yearWheel770', 'yearWheelTower', 'yearWheelTrain', 'yearWheelTrees', 'yearWheelForest', 'yearWheelFruits']
        .forEach(f => vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'), { filename: f + '.js' }));
    const C = globalThis.YearWheelCore, S = globalThis.YearWheelScene, world = C.world(true), faces = {}, times = {};
    const add = (name, mesh, yaw, at) => { const t = performance.now(); faces[name] = mesh.i.length / 3; world.bake(mesh, yaw, at); times[name] = performance.now() - t; };
    for (let i = 0; i < 12; i++) { add('month' + i, S.month(i), C.axisOf(i)); add('gate' + i, S.gate(i), C.axisOf(i - 0.5)); }
    add('balcony', S.balcony(true), 0); Object.keys(S.TOWER).forEach(id => { if (id !== 'base') add(id, S.TOWER[id](), 0); });
    ['food', 'houses'].forEach(id => add(id, S.NISAN[id](), C.axisOf(0)));
    Object.keys(S.NEAR).forEach(id => add(id, S.near(id), C.axisOf(C.MONTHS.findIndex(m => m.id === id.split(':')[0]))));
    C.NISAN.palms.forEach((p, k) => { const w = C.toWorld(0, p[0], p[1]); add('palm' + k, S.palm(1 + k % 2)(), 0, [w[0], C.ground(w[0], w[1]), w[1]]); });
    const top = C.toWorld(8, C.SEVIVON.u, C.SEVIVON.v); add('sevivon', S.spun(), 0, [top[0], C.ground(top[0], top[1]), top[1]]);
    return (made = { C, S, Q: globalThis.YearWheelQuests, world, faces, times });
};
