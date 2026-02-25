import { create } from 'zustand';
import type { Comment } from '@/lib/types';

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

interface CommentState {
  comments: Comment[];
  addComment: (comment: Omit<Comment, 'id' | 'createdAt'>) => void;
  updateComment: (id: string, text: string) => void;
  deleteComment: (id: string) => void;
}

export const useCommentStore = create<CommentState>((set) => ({
  comments: [],

  addComment: (comment) =>
    set((state) => ({
      comments: [
        ...state.comments,
        {
          ...comment,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        },
      ],
    })),

  updateComment: (id, text) =>
    set((state) => ({
      comments: state.comments.map((c) => (c.id === id ? { ...c, text } : c)),
    })),

  deleteComment: (id) =>
    set((state) => ({
      comments: state.comments.filter((c) => c.id !== id),
    })),
}));

// ---------------------------------------------------------------------------
// Selector (pure function, not stored in Zustand)
// ---------------------------------------------------------------------------

/**
 * Returns comments that match a given target type and target id.
 *
 * Usage:
 * ```ts
 * const comments = useCommentStore((s) => getCommentsByTarget(s.comments, 'section', sectionId));
 * ```
 */
export function getCommentsByTarget(
  comments: Comment[],
  targetType: Comment['targetType'],
  targetId: string,
): Comment[] {
  return comments.filter((c) => c.targetType === targetType && c.targetId === targetId);
}
