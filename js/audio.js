let ac = null;
function audio() {
    if (!ac) {
        try {
            ac = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) { }
    } if (ac && ac.state === 'suspended') ac.resume();
    return ac;
}
function noiseBuf(d) {
    const b = ac.createBuffer(1,
        Math.floor(ac.sampleRate * d),
        ac.sampleRate
    );
    const c = b.getChannelData(0);
    for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; return b;
}
function tsurune() {
    if (!audio()) return;
    const t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.35);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.55);
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), ng = ac.createGain();
    n.buffer = noiseBuf(0.12); f.type = 'highpass'; f.frequency.value = 2500;
    ng.gain.setValueAtTime(0.25, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    n.connect(f).connect(ng).connect(ac.destination); n.start(t);
}
function impact(hit) {
    if (!audio()) return;
    const t = ac.currentTime;
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    n.buffer = noiseBuf(0.25);
    f.type = 'bandpass'; f.frequency.value = hit ? 1400 : 350; f.Q.value = hit ? 1.2 : 0.7;
    g.gain.setValueAtTime(hit ? 0.9 : 0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (hit ? 0.09 : 0.2));
    n.connect(f).connect(g).connect(ac.destination); n.start(t);
}