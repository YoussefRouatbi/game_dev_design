import { Category } from '../types';

export const CATEGORIES: Category[] = [
  {
    id: 'fundamentals',
    name: 'Game Engine Fundamentals',
    shortName: 'Fundamentals',
    description: 'Core architecture behind every real-time engine: game loops, timing, ECS, and scene lifecycles.',
    accent: '#22d3ee',
    icon: 'Cpu',
  },
  {
    id: 'math',
    name: 'Game Mathematics',
    shortName: 'Game Math',
    description: 'Vectors, interpolation, matrices, dot products, and spatial transformations made visual.',
    accent: '#8b5cf6',
    icon: 'Compass',
  },
  {
    id: 'physics',
    name: 'Physics',
    shortName: 'Physics',
    description: 'Gravity, rigid bodies, collision detection, raycasting, friction, and impulse resolution.',
    accent: '#f59e0b',
    icon: 'Atom',
  },
  {
    id: 'ai',
    name: 'Game AI',
    shortName: 'Game AI',
    description: 'Pathfinding algorithms, state machines, steering behaviors, and decision architectures.',
    accent: '#10b981',
    icon: 'Brain',
  },
  {
    id: 'graphics',
    name: 'Computer Graphics',
    shortName: 'Graphics',
    description: 'From 3D triangles to shaded pixels: pipelines, rasterization, shaders, and particle emitters.',
    accent: '#3b82f6',
    icon: 'Sparkles',
  },
  {
    id: 'procedural',
    name: 'Procedural Generation',
    shortName: 'Procedural',
    description: 'Seeded randomness, gradient noise, fractal terrain, biomes, and dungeon generation.',
    accent: '#14b8a6',
    icon: 'Mountain',
  },
  {
    id: 'systems',
    name: 'Game Systems',
    shortName: 'Systems',
    description: 'Reusable gameplay architecture including cameras, animation machines, saves, and inputs.',
    accent: '#ec4899',
    icon: 'Layers',
  },
  {
    id: 'performance',
    name: 'Performance',
    shortName: 'Performance',
    description: 'Frame budgets, spatial partitioning, draw call batching, quadtrees, and memory layout.',
    accent: '#f43f5e',
    icon: 'Gauge',
  },
];

export const getCategoryById = (id: string) =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
