const SIGNALS = {
  tap: [[440, 0, .045, .025]],
  door: [[659, 0, .23], [784, .12, .31]],
  critic: [[784, 0, .32], [988, .15, .34], [1175, .3, .4]],
  ready: [[1047, 0, .27], [1319, .10, .36]],
  burn: [[220, 0, .22], [165, .12, .29]],
  cash: [[660, 0, .14], [880, .09, .19], [1109, .16, .27]],
  miss: [[330, 0, .15], [247, .14, .22]],
  discard: [[392, 0, .07, .025], [262, .05, .08, .025]],
  done: [[523, 0, .23], [659, .16, .25], [784, .32, .28], [1047, .5, .44]],
};

const MELODY = [
  [261.63, 392, 523.25, 659.25, 587.33, 523.25, 392, 440],
  [220, 329.63, 523.25, 659.25, 523.25, 493.88, 440, 329.63],
  [174.61, 349.23, 440, 523.25, 440, 392, 349.23, 329.63],
  [196, 293.66, 392, 587.33, 493.88, 392, 293.66, 392],
].flat();

export class BakeryAudio {
  #context;
  #enabled;
  #master;
  #loop;
  #beat = 0;

  constructor(enabled) { this.#enabled = enabled; }

  set enabled(value) {
    this.#enabled = value;
    if (this.#master) this.#master.gain.value = value ? 0.58 : 0;
    if (!value) {
      clearInterval(this.#loop);
      this.#loop = null;
    } else {
      this.wake();
    }
  }

  wake() {
    if (!this.#enabled) return;
    const AudioEngine = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!AudioEngine) return;
    if (!this.#context) {
      this.#context = new AudioEngine();
      this.#master = this.#context.createGain();
      this.#master.gain.value = .58;
      this.#master.connect(this.#context.destination);
    }
    if (this.#context.state !== "running") this.#context.resume().catch(() => {});
    if (!this.#loop) {
      this.#loop = setInterval(() => {
        if (document.hidden) return;
        const note = MELODY[this.#beat % MELODY.length];
        this.#tone(note, 0, .55, this.#beat % 8 === 0 ? .031 : .015);
        this.#beat++;
      }, 395);
    }
  }

  #tone(frequency, delay, length, volume = .08) {
    if (!this.#context || !this.#enabled) return;
    const start = this.#context.currentTime + delay;
    const oscillator = this.#context.createOscillator();
    const envelope = this.#context.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = frequency < 300 ? "triangle" : "sine";
    envelope.gain.setValueAtTime(.001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + .018);
    envelope.gain.exponentialRampToValueAtTime(.001, start + length);
    oscillator.connect(envelope);
    envelope.connect(this.#master);
    oscillator.start(start);
    oscillator.stop(start + length);
  }

  play(name) {
    SIGNALS[name]?.forEach(([frequency, delay, length, volume]) => this.#tone(frequency, delay, length, volume));
  }
}
