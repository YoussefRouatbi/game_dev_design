import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface QuizScore {
  correct: number;
  total: number;
  completedAt: string;
}

interface AppState {
  theme: 'dark' | 'light';
  completedLessons: string[];
  completedChallenges: string[];
  quizScores: Record<string, QuizScore>;
  searchOpen: boolean;
  lessonSidebarOpen: boolean;

  toggleTheme: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleLessonComplete: (lessonId: string) => void;
  markLessonComplete: (lessonId: string) => void;
  markChallengeComplete: (lessonId: string) => void;
  recordQuizScore: (lessonId: string, correct: number, total: number) => void;
  setSearchOpen: (open: boolean) => void;
  setLessonSidebarOpen: (open: boolean) => void;
  resetProgress: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'dark',
      completedLessons: [],
      completedChallenges: [],
      quizScores: {},
      searchOpen: false,
      lessonSidebarOpen: true,

      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      setTheme: (theme) => set({ theme }),

      toggleLessonComplete: (lessonId) =>
        set((state) => {
          const exists = state.completedLessons.includes(lessonId);
          return {
            completedLessons: exists
              ? state.completedLessons.filter((id) => id !== lessonId)
              : [...state.completedLessons, lessonId],
          };
        }),

      markLessonComplete: (lessonId) =>
        set((state) =>
          state.completedLessons.includes(lessonId)
            ? state
            : { completedLessons: [...state.completedLessons, lessonId] }
        ),

      markChallengeComplete: (lessonId) =>
        set((state) =>
          state.completedChallenges.includes(lessonId)
            ? state
            : { completedChallenges: [...state.completedChallenges, lessonId] }
        ),

      recordQuizScore: (lessonId, correct, total) =>
        set((state) => ({
          quizScores: {
            ...state.quizScores,
            [lessonId]: { correct, total, completedAt: new Date().toISOString() },
          },
          completedLessons:
            correct === total && !state.completedLessons.includes(lessonId)
              ? [...state.completedLessons, lessonId]
              : state.completedLessons,
        })),

      setSearchOpen: (open) => set({ searchOpen: open }),
      setLessonSidebarOpen: (open) => set({ lessonSidebarOpen: open }),
      resetProgress: () =>
        set({ completedLessons: [], completedChallenges: [], quizScores: {} }),
    }),
    {
      name: 'gamedev-lab-state-v1',
      partialize: (state) => ({
        theme: state.theme,
        completedLessons: state.completedLessons,
        completedChallenges: state.completedChallenges,
        quizScores: state.quizScores,
      }),
    }
  )
);
