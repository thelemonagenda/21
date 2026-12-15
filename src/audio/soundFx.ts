type SoundName = 'select' | 'menu' | 'click' | 'portClick' | 'warp' | 'land' | 'credit' | 'alert' | 'fuel' | 'dice';

const SOUND_FILES: Record<SoundName, string> = {
  select: 'beep1.wav',
  menu: 'beep2.wav',
  click: 'Click.wav',
  portClick: 'beep5.wav',
  warp: 'warpupx2.wav',
  land: 'Airlock.wav',
  credit: 'beep3.wav',
  alert: 'Red Alert.wav',
  fuel: 'beep4.wav',
  dice: 'beep5.wav',
};

const SOUND_NAMES: SoundName[] = [
  'select',
  'menu',
  'click',
  'portClick',
  'warp',
  'land',
  'credit',
  'alert',
  'fuel',
  'dice',
];

class SoundEngine {
  private audioElements = new Map<SoundName, HTMLAudioElement>();
  public enabled = true;

  constructor() {
    if (typeof window === 'undefined') return;

    SOUND_NAMES.forEach((name) => {
      const audio = new Audio(`/assets/sounds/${encodeURIComponent(SOUND_FILES[name])}`);
      audio.preload = 'auto';
      this.audioElements.set(name, audio);
    });
  }

  private playFile(name: SoundName) {
    if (!this.enabled) return;

    const audio = this.audioElements.get(name);
    if (!audio) {
      console.error(`Sound effect "${name}" is not configured.`);
      return;
    }

    const playback = audio.cloneNode() as HTMLAudioElement;
    playback.volume = 0.6;
    playback.play().catch((error: unknown) => {
      console.warn(`Unable to play sound effect "${name}".`, error);
    });
  }

  public playSelect() {
    this.playFile('select');
  }

  public playMenu() {
    this.playFile('menu');
  }

  public playClick(_freq = 680, _duration = 0.04) {
    this.playFile('click');
  }

  public playPortClick() {
    this.playFile('portClick');
  }

  public playHyperspaceJump() {
    this.playFile('warp');
  }

  public playLanding() {
    this.playFile('land');
  }

  public playCredit() {
    this.playFile('credit');
  }

  public playAlert() {
    this.playFile('alert');
  }

  public playFuel() {
    this.playFile('fuel');
  }

  public playDiceRoll() {
    this.playFile('dice');
  }
}

export const sound = new SoundEngine();
