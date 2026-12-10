const FA = { fL: 0.42, fR: -0.42 }, FT = { fL: 0.10, fR: -0.10 };
const P = {
    shitsu: { L: [0.30, 0.97], Le: [0.28, 1.20], R: [-0.30, 0.97], Re: [-0.28, 1.20], ang: 0.30, nock: 0, flip: 0, head: 0, ...FT },
    look: { L: [0.30, 0.97], Le: [0.28, 1.20], R: [-0.30, 0.97], Re: [-0.28, 1.20], ang: 0.30, nock: 0, flip: 0, head: 1, ...FT },
    ashi1: { L: [0.30, 0.97], Le: [0.28, 1.20], R: [-0.30, 0.97], Re: [-0.28, 1.20], ang: 0.30, nock: 0, flip: 0, head: 1, fL: 0.42, fR: -0.10 },
    ashi2: { L: [0.30, 0.97], Le: [0.28, 1.20], R: [-0.30, 0.97], Re: [-0.28, 1.20], ang: 0.30, nock: 0, flip: 0, head: 1, ...FA },
    dozu: { L: [0.29, 0.95], Le: [0.28, 1.19], R: [-0.29, 0.97], Re: [-0.28, 1.20], ang: 0.10, nock: 0, flip: 0, head: 0, ...FA },
    torikake: { L: [0.28, 1.00], Le: [0.36, 1.19], R: [0.11, 1.00], Re: [-0.26, 1.16], ang: 0.0, nock: 1, flip: 0, head: 0, ...FA },
    tenouchi: { L: [0.25, 1.12], Le: [0.42, 1.26], R: [0.09, 1.12], Re: [-0.30, 1.22], ang: 0.0, nock: 1, flip: 0, head: 0, ...FA },
    kamae: { L: [0.25, 1.12], Le: [0.42, 1.26], R: [0.09, 1.12], Re: [-0.30, 1.22], ang: 0.0, nock: 1, flip: 0, head: 1, ...FA },
    uchi: { L: [0.12, 1.95], Le: [0.34, 1.72], R: [-0.04, 1.95], Re: [-0.32, 1.72], ang: 0.0, nock: 1, flip: 0, head: 1, ...FA },
    daisan: { L: [0.66, 1.92], Le: [0.46, 1.73], R: [0.02, 1.92], Re: [-0.31, 1.80], ang: 0.0, nock: 1, flip: 0, head: 1, ...FA },
    kai: { L: [0.84, 1.52], Le: [0.53, 1.50], R: [-0.22, 1.53], Re: [-0.54, 1.41], ang: 0.0, nock: 1, flip: 0, head: 1, ...FA },
    zanshin: { L: [0.86, 1.48], Le: [0.53, 1.46], R: [-0.80, 1.46], Re: [-0.49, 1.45], ang: 0.0, nock: 0, flip: 1, head: 1, ...FA },
    taoshi: { L: [0.30, 0.97], Le: [0.28, 1.20], R: [-0.30, 0.97], Re: [-0.28, 1.20], ang: 0.30, nock: 0, flip: 0, head: 0, ...FA }
};
const PREP_REST = [
    { st: 1, sub: '顔を正面に戻し、腰を据えて本弭を左膝頭へ', d: 1.6, a: 'ashi2', b: 'dozu' },
    { st: 2, sub: '取懸け', d: 1.3, a: 'dozu', b: 'torikake' },
    { st: 2, sub: '手の内', d: 1.2, a: 'torikake', b: 'tenouchi' },
    { st: 2, sub: '物見', d: 1.2, a: 'tenouchi', b: 'kamae' }
];
const SEQ_FIRST = [
    { st: 0, sub: '物見をして的を見定める', d: 1.0, a: 'shitsu', b: 'look' },
    { st: 0, sub: '左足を踏み開く', d: 1.2, a: 'look', b: 'ashi1' },
    { st: 0, sub: '右足を踏み開く', d: 1.2, a: 'ashi1', b: 'ashi2' },
    ...PREP_REST
];
const SEQ_NEXT = [{
    st: 1,
    sub: '息を整える',
    d: 0.6, a: 'taoshi', b: 'taoshi'
}, {
    ...PREP_REST[0],
    a: 'taoshi',
    sub: '腰を据えて本弭を左膝頭へ'
}, ...PREP_REST.slice(1)];
let pose = P.shitsu;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function mix(a, b, t) {
    const o = {};
    for (const k in a) o[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t)] : (k === 'nock' || k === 'flip') ? (t < 0.5 ? a[k] : b[k]) : lerp(a[k], b[k], t);
    return o;
}

function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
}