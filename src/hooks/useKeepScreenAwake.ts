import { useKeepAwake } from 'expo-keep-awake';

/** Prevents the phone from sleeping while a timed session or orthotic is on screen. */
export function useKeepScreenAwake(): void {
  useKeepAwake();
}
