import * as Tone from "tone";
import Manager from "./Manager";

let instance = null;

export default class AudioManager {
  constructor(rootNote, instrument) {
    if (instance) {
      return instance;
    }
    instance = this;

    this.manager = new Manager();

    this.rootNote = rootNote;
    this.instrument = instrument;
    console.log(this.rootNote, "from constrcutor");

    console.log("AudioManager initialized");

    this.initEffects();
    this.initInstruments();
  }

  initEffects = () => {
    this.reverb = new Tone.Reverb({
      decay: 2.5,
      preDelay: 0.01,
      wet: 0.25, // Mix between dry (0) and wet (1) signal
    }).toDestination();
  };

  initInstruments = () => {
    if (this.instrument === 1) {
      this.synth = new Tone.FMSynth({
        harmonicity: 12,
        modulationIndex: 15,
        envelope: {
          attack: 0.05,
          decay: 0.005,
          sustain: 0.08,
          release: 0.1,
        },
        modulation: {
          type: "sawtooth",
        },
        oscillator: {
          type: "triangle",
        },
      }).connect(this.reverb);
    } else if (this.instrument === 3) {
      this.synth = new Tone.AMSynth({
        harmonicity: 3.5,
        envelope: {
          attack: 0.02,
          decay: 0.3,
          sustain: 0.1,
          release: 0.5,
        },
        modulation: {
          type: "square",
        },
        modulationEnvelope: {
          attack: 0.5,
          decay: 0.01,
          sustain: 1,
          release: 0.5,
        },
      }).connect(this.reverb);
    }
  };

  playSound = (chars, delay, delayRandomness) => {
    if (Tone.context.state != "running") {
      Tone.start();
    }

    const cleanChars = chars.replace(/\s/g, "");
    const now = Tone.now();

    this.synth.triggerAttackRelease(`${this.rootNote}4`, "256n", now);
    this.synth.triggerAttackRelease(
      `${this.rootNote}5`,
      "256n",
      now + (delay / 1000) * 2
    );

    let currentTime = now + (delay / 1000) * 10;

    for (let i = 0; i < cleanChars.length; i += 8) {
      const randomDelay = (Math.random() * delayRandomness) / 1000;

      const byte = cleanChars.substring(i, i + 8);
      const isASpace = byte === "00100000";

      if (isASpace) {
        currentTime += (delay / 1000) * 2;
      } else {
        let sum = 0;
        for (let j = 0; j < 8; j++) {
          sum += parseInt(byte[j]);
        }

        this.synth.triggerAttackRelease(
          `${this.rootNote}${sum}`,
          "128n",
          currentTime + randomDelay
        );
        currentTime += delay / 1000;
      }
    }

    const endTime = currentTime + (delay / 1000) * 3;
    this.synth.triggerAttackRelease(
      `${this.rootNote}5`,
      "256n",
      endTime + (delay / 1000) * 3
    );
    this.synth.triggerAttackRelease(
      `${this.rootNote}4`,
      "256n",
      endTime + (delay / 1000) * 6
    );
  };

  playFX = (name) => {
    const audio = document.createElement('audio')
    audio.src = `/sounds/${name}`;
    this.manager.experience.appendChild(audio)
    audio.play()

    audio.addEventListener('ended', () => {
      audio.remove()
    })
  }
}
