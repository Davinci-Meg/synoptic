import { create } from 'zustand';

const MAX_HISTORY = 50;

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

interface HistoryState {
  past: string[];
  future: string[];
  canUndo: boolean;
  canRedo: boolean;
  pushState: (snapshot: string) => void;
  undo: () => string | null;
  redo: () => string | null;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  past: [],
  future: [],
  canUndo: false,
  canRedo: false,

  pushState: (snapshot) =>
    set((state) => {
      const newPast = [...state.past, snapshot];
      // Keep only the last MAX_HISTORY entries
      if (newPast.length > MAX_HISTORY) {
        newPast.splice(0, newPast.length - MAX_HISTORY);
      }
      return {
        past: newPast,
        future: [],
        canUndo: true,
        canRedo: false,
      };
    }),

  undo: () => {
    const state = get();
    if (state.past.length === 0) return null;

    const newPast = [...state.past];
    const snapshot = newPast.pop()!;
    const newFuture = [snapshot, ...state.future];

    set({
      past: newPast,
      future: newFuture,
      canUndo: newPast.length > 0,
      canRedo: true,
    });

    // Return the *previous* state (the one that was on top of past before
    // the one we just popped). The caller should restore the document to
    // the state that was *before* the popped snapshot.  If past is now
    // empty we return the snapshot itself so the caller can decide what
    // to restore.
    return snapshot;
  },

  redo: () => {
    const state = get();
    if (state.future.length === 0) return null;

    const newFuture = [...state.future];
    const snapshot = newFuture.shift()!;
    const newPast = [...state.past, snapshot];

    set({
      past: newPast,
      future: newFuture,
      canUndo: true,
      canRedo: newFuture.length > 0,
    });

    return snapshot;
  },
}));
