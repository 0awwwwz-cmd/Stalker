class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private heliGain: GainNode | null = null;
  private heliOsc: OscillatorNode | null = null;
  private heliRunning = false;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const length = this.ctx.sampleRate * 1.5;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public playGunshot(style: 'pm' | 'toz34' | 'aks74u' | 'ak74m' | 'vss' | 'svd' | 'gauss') {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    if (style === 'gauss') {
      // High-voltage electromagnetic discharge + supersonic plasma crack
      const zapOsc = ctx.createOscillator();
      const zapGain = ctx.createGain();
      zapOsc.type = 'sawtooth';
      zapOsc.frequency.setValueAtTime(1950, now);
      zapOsc.frequency.exponentialRampToValueAtTime(190, now + 0.24);
      zapGain.gain.setValueAtTime(0.24, now);
      zapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      zapOsc.connect(zapGain);
      zapGain.connect(ctx.destination);
      zapOsc.start(now);
      zapOsc.stop(now + 0.26);

      const crack = ctx.createBufferSource();
      crack.buffer = this.noiseBuffer;
      const crackFilter = ctx.createBiquadFilter();
      crackFilter.type = 'bandpass';
      crackFilter.frequency.setValueAtTime(2400, now);
      crackFilter.Q.setValueAtTime(2.5, now);
      const crackGain = ctx.createGain();
      crackGain.gain.setValueAtTime(0.28, now);
      crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      crack.connect(crackFilter);
      crackFilter.connect(crackGain);
      crackGain.connect(ctx.destination);
      crack.start(now);
      crack.stop(now + 0.14);
      return;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    let duration = 0.16;
    let freq = 1400;
    let vol = 0.28;

    if (style === 'pm') {
      duration = 0.12;
      freq = 1800;
      vol = 0.22;
    } else if (style === 'toz34') {
      duration = 0.28;
      freq = 900;
      vol = 0.4;
    } else if (style === 'vss') {
      // Suppressed thump
      duration = 0.09;
      freq = 650;
      vol = 0.14;
    } else if (style === 'svd') {
      duration = 0.3;
      freq = 1600;
      vol = 0.36;
    } else {
      duration = 0.15;
      freq = 1450;
      vol = 0.27;
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + duration);

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration);

    // Low punch oscillator
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(style === 'vss' ? 110 : 175, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.08);
    oscGain.gain.setValueAtTime(style === 'vss' ? 0.1 : 0.22, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playReload() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const clicks = [0, 0.25, 0.55];
    clicks.forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(idx === 1 ? 520 : 880, now + offset);
      gain.gain.setValueAtTime(0.06, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.05);
    });
  }

  public playExplosion() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, now);
    filter.frequency.exponentialRampToValueAtTime(55, now + 1.1);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 1.2);
  }

  public playGeigerClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1400 + Math.random() * 900, now);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.016);
  }

  public playAnomalyBeep(pitch = 920) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playMutantGrowl() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(135 + Math.random() * 40, now);
    osc.frequency.linearRampToValueAtTime(75, now + 0.28);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  public playHitMarker() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1150, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.04);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playPickup() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [520, 780].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.06, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.1);
    });
  }

  public playAxeChop(hitWood: boolean) {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // Swish air noise
    const swish = ctx.createBufferSource();
    swish.buffer = this.noiseBuffer;
    const swishFilter = ctx.createBiquadFilter();
    swishFilter.type = 'bandpass';
    swishFilter.frequency.setValueAtTime(hitWood ? 720 : 1200, now);
    const swishGain = ctx.createGain();
    swishGain.gain.setValueAtTime(hitWood ? 0.28 : 0.14, now);
    swishGain.gain.exponentialRampToValueAtTime(0.001, now + (hitWood ? 0.14 : 0.1));
    swish.connect(swishFilter);
    swishFilter.connect(swishGain);
    swishGain.connect(ctx.destination);
    swish.start(now);
    swish.stop(now + 0.15);

    if (hitWood) {
      // Crisp wooden thwack
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240 + Math.random() * 45, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.12);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    }
  }

  public playChainsawCut(hitWood: boolean) {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // 2-stroke chainsaw engine snarl
    const revOsc = ctx.createOscillator();
    const revFilter = ctx.createBiquadFilter();
    const revGain = ctx.createGain();
    revOsc.type = 'sawtooth';
    revOsc.frequency.setValueAtTime(88, now);
    revOsc.frequency.exponentialRampToValueAtTime(hitWood ? 195 : 165, now + 0.08);
    revOsc.frequency.exponentialRampToValueAtTime(98, now + 0.34);

    revFilter.type = 'lowpass';
    revFilter.frequency.setValueAtTime(hitWood ? 1150 : 880, now);

    revGain.gain.setValueAtTime(0.02, now);
    revGain.gain.linearRampToValueAtTime(hitWood ? 0.24 : 0.16, now + 0.04);
    revGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    revOsc.connect(revFilter);
    revFilter.connect(revGain);
    revGain.connect(ctx.destination);
    revOsc.start(now);
    revOsc.stop(now + 0.36);

    // High-speed chain teeth rasp
    const rasp = ctx.createBufferSource();
    rasp.buffer = this.noiseBuffer;
    const raspFilter = ctx.createBiquadFilter();
    raspFilter.type = 'bandpass';
    raspFilter.frequency.setValueAtTime(hitWood ? 1450 : 1050, now);
    raspFilter.Q.setValueAtTime(1.8, now);
    const raspGain = ctx.createGain();
    raspGain.gain.setValueAtTime(hitWood ? 0.26 : 0.1, now);
    raspGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    rasp.connect(raspFilter);
    raspFilter.connect(raspGain);
    raspGain.connect(ctx.destination);
    rasp.start(now);
    rasp.stop(now + 0.29);

    if (hitWood) {
      // Crisp timber crack as the pine is sliced through
      const snap = ctx.createOscillator();
      const snapGain = ctx.createGain();
      snap.type = 'triangle';
      snap.frequency.setValueAtTime(210, now + 0.09);
      snap.frequency.exponentialRampToValueAtTime(52, now + 0.24);
      snapGain.gain.setValueAtTime(0.28, now + 0.09);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      snap.connect(snapGain);
      snapGain.connect(ctx.destination);
      snap.start(now + 0.09);
      snap.stop(now + 0.26);
    }
  }

  public playFireplaceBurn() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const whoosh = ctx.createBufferSource();
    whoosh.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(550, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.18);
    filter.frequency.exponentialRampToValueAtTime(260, now + 0.55);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    whoosh.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    whoosh.start(now);
    whoosh.stop(now + 0.6);

    [440, 660].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.08 + i * 0.08);
      og.gain.setValueAtTime(0.06, now + 0.08 + i * 0.08);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.22 + i * 0.08);
      osc.connect(og);
      og.connect(ctx.destination);
      osc.start(now + 0.08 + i * 0.08);
      osc.stop(now + 0.24 + i * 0.08);
    });
  }

  public playPdaBeep() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1320, now);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playFootstep() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.09);
  }

  public startHelicopterRotor() {
    const ctx = this.ensureContext();
    if (!ctx || this.heliRunning) return;
    this.heliRunning = true;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(18, ctx.currentTime);
    gain.gain.setValueAtTime(0.09, ctx.currentTime);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(120, ctx.currentTime);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    this.heliOsc = osc;
    this.heliGain = gain;
  }

  public stopHelicopterRotor() {
    if (!this.heliRunning) return;
    this.heliRunning = false;
    try {
      this.heliOsc?.stop();
      this.heliOsc?.disconnect();
      this.heliGain?.disconnect();
    } catch {
      // ignore
    }
    this.heliOsc = null;
    this.heliGain = null;
  }

  public playGuitarChord(stepIndex: number, volumeScale = 1) {
    const ctx = this.ensureContext();
    if (!ctx || volumeScale <= 0.03) return;
    const now = ctx.currentTime;
    // Atmospheric Stalker minor acoustic chords: Em, Am, C, B7
    const chords = [
      [164.81, 196.0, 246.94, 329.63],
      [220.0, 261.63, 329.63, 440.0],
      [130.81, 196.0, 261.63, 329.63],
      [123.47, 185.0, 246.94, 311.13],
    ];
    const chord = chords[stepIndex % chords.length];
    chord.forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1250, t);
      filter.frequency.exponentialRampToValueAtTime(340, t + 1.1);
      gain.gain.setValueAtTime(0.045 * volumeScale, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.25);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.3);
    });
  }

  public playEmissionWarning() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Urgent PDA blowout klaxon (3 descending warning pulses) + sub-bass rumble
    [0, 0.36, 0.72].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(640, now + offset);
      osc.frequency.linearRampToValueAtTime(420, now + offset + 0.24);
      gain.gain.setValueAtTime(0.08, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.3);
    });

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(52, now);
    sub.frequency.linearRampToValueAtTime(36, now + 1.4);
    subGain.gain.setValueAtTime(0.22, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 1.5);
  }

  public playEmissionSurge() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(75, now + 1.4);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 1.5);
  }

  public playUnlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [340, 620, 920].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.08, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.1);
    });
  }

  public playCarDrive() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // Car door slam thud
    const doorOsc = ctx.createOscillator();
    const doorGain = ctx.createGain();
    doorOsc.type = 'triangle';
    doorOsc.frequency.setValueAtTime(140, now);
    doorOsc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    doorGain.gain.setValueAtTime(0.32, now);
    doorGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    doorOsc.connect(doorGain);
    doorGain.connect(ctx.destination);
    doorOsc.start(now);
    doorOsc.stop(now + 0.17);

    // Engine starter & winter off-roader rev
    const eng = ctx.createOscillator();
    const engFilter = ctx.createBiquadFilter();
    const engGain = ctx.createGain();
    eng.type = 'sawtooth';
    eng.frequency.setValueAtTime(48, now + 0.16);
    eng.frequency.linearRampToValueAtTime(72, now + 0.36);
    eng.frequency.exponentialRampToValueAtTime(132, now + 0.72);
    eng.frequency.exponentialRampToValueAtTime(64, now + 1.15);

    engFilter.type = 'lowpass';
    engFilter.frequency.setValueAtTime(340, now + 0.16);

    engGain.gain.setValueAtTime(0.001, now + 0.16);
    engGain.gain.linearRampToValueAtTime(0.2, now + 0.28);
    engGain.gain.exponentialRampToValueAtTime(0.001, now + 1.18);

    eng.connect(engFilter);
    engFilter.connect(engGain);
    engGain.connect(ctx.destination);
    eng.start(now + 0.16);
    eng.stop(now + 1.2);

    // Snow/gravel tire crunch
    const tires = ctx.createBufferSource();
    tires.buffer = this.noiseBuffer;
    const tireFilter = ctx.createBiquadFilter();
    tireFilter.type = 'bandpass';
    tireFilter.frequency.setValueAtTime(650, now + 0.35);
    const tireGain = ctx.createGain();
    tireGain.gain.setValueAtTime(0.001, now + 0.35);
    tireGain.gain.linearRampToValueAtTime(0.14, now + 0.55);
    tireGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    tires.connect(tireFilter);
    tireFilter.connect(tireGain);
    tireGain.connect(ctx.destination);
    tires.start(now + 0.35);
    tires.stop(now + 1.18);
  }
}

export const soundEngine = new SoundEngine();
