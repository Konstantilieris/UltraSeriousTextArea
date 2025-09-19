import { create } from "zustand";
import { persist } from "zustand/middleware";

const MAX_HISTORY = 100;

type State = {
  noteId: string | null;
  value: string;
  savedValue: string;
  past: string[];
  future: string[];
  saving: boolean;
};

type Actions = {
  setValue: (next: string) => void;
  reset: (next?: string) => void;
  undo: () => void;
  redo: () => void;
  setNoteId: (id: string | null) => void;
  markSaved: () => void;
  setSaving: (flag: boolean) => void;
  resetHistory: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
};

export const useNoteStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      noteId: null,
      value: "",
      savedValue: "",
      past: [],
      future: [],
      saving: false,

      setValue: (next) => {
        const { value, past } = get();
        if (next === value) return;
        const newPast = [...past, value].slice(-MAX_HISTORY);
        set({ value: next, past: newPast, future: [] });
      },

      reset: (next = "") =>
        set({ value: next, savedValue: next, past: [], future: [] }),

      undo: () => {
        const { past, future, value } = get();
        if (past.length === 0) return;
        const previous = past[past.length - 1];
        set({
          value: previous,
          past: past.slice(0, -1),
          future: [value, ...future],
        });
      },

      redo: () => {
        const { past, future, value } = get();
        if (future.length === 0) return;
        const next = future[0];
        set({
          value: next,
          past: [...past, value],
          future: future.slice(1),
        });
      },

      setNoteId: (id) => set({ noteId: id }),

      markSaved: () => {
        const { value } = get();
        set({ savedValue: value });
      },

      setSaving: (flag) => set({ saving: flag }),

      resetHistory: () => set({ past: [], future: [] }),

      canUndo: () => get().past.length > 0,
      canRedo: () => get().future.length > 0,
    }),
    {
      name: "note-meta", // persist only lightweight metadata
      partialize: (state) => ({ noteId: state.noteId }),
    }
  )
);
