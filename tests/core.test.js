// Проверка расчётного ядра из index.html на случаях с известным ответом
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const core = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const m = new Function(core + ';return{rates,dcf,shield,ddm,option,solve}')();
const near = (a, b, e, t) => { assert(Math.abs(a - b) <= e, `${t}: ${a}, ожидалось ${b}`); console.log('ok ', t); };

const p = { rev: 500, g1: 8, m0: 18, m1: 20, tax: 20, s2c: 1.6, g: 3.5, roic: 13, nd: 300, sh: 100,
  rf: 4.2, erp: 4.5, crp: 2.5, bu: .8, de: 25, kd: 7.5, debt: 350, n: 0,
  eps: .55, pay: 45, dg: 8, dn: 5, dgs: 3.5, roe: 16 };

near(m.option({ oS: 100, oK: 100, oT: 1, oV: 20, oR: 5, oY: 0 }).c, 10.4506, 1e-3, 'Блэк–Шоулз, учебный пример');
near(m.dcf({ ...p, g1: 0, g: 0, m0: 20, m1: 20 }, 10).ev, 800, 1e-6, 'нулевой рост: вечная рента NOPAT / WACC');
const q = m.dcf({ ...p, roic: 10 }, 10);
near(q.tv, q.nT / .1, 1e-6, 'ROIC = WACC: рост не влияет на терминальную стоимость');
const ke = m.rates(p).ke, po = 1 - 3.5 / 16;
near(m.ddm({ ...p, dg: 3.5, pay: po * 100 }).ps, .55 * 1.035 * po / ((ke - 3.5) / 100), 1e-9, 'дивиденды: сходится с моделью Гордона');
near(m.shield({ ...p, n: 1 }), 350 * .075 * .2 / 1.075, 1e-9, 'налоговый щит за один год');
const w = m.rates(p).wacc, g = m.solve(x => m.dcf({ ...p, g1: x }, w).ps - 11, -30, 80, 8);
near(m.dcf({ ...p, g1: g }, w).ps, 11, 1e-6, 'reverse DCF возвращает рыночную цену');
