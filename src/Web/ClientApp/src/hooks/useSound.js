import { Howl } from 'howler';
import { useCallback } from 'react';

export function useSound(src) {
  const sound = new Howl({ src: [src], volume: 0.5 });
  return useCallback(() => sound.play(), [sound]);
}
