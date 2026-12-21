import { LESSONS_PART_1 } from './lessonsPart1';
import { LESSONS_PART_2 } from './lessonsPart2';
import { Lesson } from '../types';

export const LESSONS: Lesson[] = [...LESSONS_PART_1, ...LESSONS_PART_2];

export const getLessonBySlug = (slug: string): Lesson | undefined =>
  LESSONS.find((l) => l.slug === slug || l.id === slug);

export const getAdjacentLessons = (lessonId: string) => {
  const idx = LESSONS.findIndex((l) => l.id === lessonId);
  return {
    prev: idx > 0 ? LESSONS[idx - 1] : undefined,
    next: idx >= 0 && idx < LESSONS.length - 1 ? LESSONS[idx + 1] : undefined,
  };
};
