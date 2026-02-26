export interface AudioPlayback {
  loop: boolean;
  currentTime: number;
  play: () => Promise<void> | void;
  pause: () => void;
}

export async function syncLoopingAudio(audio: AudioPlayback, enabled: boolean): Promise<void> {
  if (enabled) {
    audio.loop = true;
    await audio.play();
    return;
  }

  audio.pause();
  audio.currentTime = 0;
}

export async function playEffectIfEnabled(audio: AudioPlayback, enabled: boolean): Promise<void> {
  if (!enabled) {
    return;
  }

  audio.currentTime = 0;
  await audio.play();
}
