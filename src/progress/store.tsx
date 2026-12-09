import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import {
  acceptLevel,
  chooseLevel,
  dateKey,
  declineLevel,
  emptyProgress,
  recordDaily,
} from '@/model/progress';
import type { Level, ProgressState, Rating } from '@/model/types';

const KEY = 'thor.v1';

type Store = {
  ready: boolean;
  state: ProgressState;
  completeDaily: (rating?: Rating) => void;
  acceptOffer: () => void;
  declineOffer: () => void;
  setLevel: (level: Level) => void;
  setAutoAdvance: (value: boolean) => void;
  setReminder: (enabled: boolean, hour: number, minute: number) => void;
  finishOrthotic: (minutes: number) => void;
  finishLowerBack: () => void;
  finishNeckCare: () => void;
  resetProgress: () => void;
};

const Context = createContext<Store | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(emptyProgress());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...emptyProgress(), ...JSON.parse(raw) });
      })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) void AsyncStorage.setItem(KEY, JSON.stringify(state));
  }, [ready, state]);

  const value: Store = {
    ready,
    state,
    completeDaily: (rating) => setState((current) => recordDaily(current, dateKey(new Date()), rating)),
    acceptOffer: () => setState((current) => acceptLevel(current)),
    declineOffer: () => setState((current) => declineLevel(current)),
    setLevel: (level) => setState((current) => chooseLevel(current, level)),
    setAutoAdvance: (autoAdvance) => setState((current) => ({ ...current, autoAdvance })),
    setReminder: (reminderEnabled, reminderHour, reminderMinute) =>
      setState((current) => ({ ...current, reminderEnabled, reminderHour, reminderMinute })),
    finishOrthotic: (minutes) =>
      setState((current) => ({
        ...current,
        orthoticUses: [...current.orthoticUses, { date: dateKey(new Date()), minutes }],
      })),
    finishLowerBack: () => setState((current) => ({ ...current, lowerBackDate: dateKey(new Date()) })),
    finishNeckCare: () => setState((current) => ({ ...current, neckCareDate: dateKey(new Date()) })),
    resetProgress: () =>
      setState((current) => ({
        ...emptyProgress(),
        autoAdvance: current.autoAdvance,
        reminderEnabled: current.reminderEnabled,
        reminderHour: current.reminderHour,
        reminderMinute: current.reminderMinute,
      })),
  };

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useProgress(): Store {
  const value = useContext(Context);
  if (!value) throw new Error('ProgressProvider is missing');
  return value;
}
