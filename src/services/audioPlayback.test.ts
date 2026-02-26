import { describe, expect, it, vi } from 'vitest';
import { playEffectIfEnabled, syncLoopingAudio } from './audioPlayback';

function createAudioMock() {
  return {
    loop: false,
    currentTime: 8,
    play: vi.fn(() => Promise.resolve()),
    pause: vi.fn()
  };
}

describe('syncLoopingAudio', () => {
  it('plays looping audio when enabled', async () => {
    const audio = createAudioMock();

    await syncLoopingAudio(audio, true);

    expect(audio.loop).toBe(true);
    expect(audio.play).toHaveBeenCalledTimes(1);
    expect(audio.pause).not.toHaveBeenCalled();
  });

  it('pauses and rewinds audio when disabled', async () => {
    const audio = createAudioMock();

    await syncLoopingAudio(audio, false);

    expect(audio.pause).toHaveBeenCalledTimes(1);
    expect(audio.currentTime).toBe(0);
    expect(audio.play).not.toHaveBeenCalled();
  });
});

describe('playEffectIfEnabled', () => {
  it('rewinds and plays effect when enabled', async () => {
    const audio = createAudioMock();

    await playEffectIfEnabled(audio, true);

    expect(audio.currentTime).toBe(0);
    expect(audio.play).toHaveBeenCalledTimes(1);
  });

  it('does nothing when disabled', async () => {
    const audio = createAudioMock();

    await playEffectIfEnabled(audio, false);

    expect(audio.play).not.toHaveBeenCalled();
    expect(audio.pause).not.toHaveBeenCalled();
    expect(audio.currentTime).toBe(8);
  });
});
