import { SimulationKey } from '../types';
import { GameLoopSim } from './GameLoopSim';
import { DeltaTimeSim } from './DeltaTimeSim';
import { VectorsSim } from './VectorsSim';
import { LerpSim } from './LerpSim';
import { CollisionSim } from './CollisionSim';
import { PhysicsSim } from './PhysicsSim';
import { PathfindingSim } from './PathfindingSim';
import { StateMachineSim } from './StateMachineSim';
import { EcsSim } from './EcsSim';
import { RaycastingSim } from './RaycastingSim';
import { ParticlesSim } from './ParticlesSim';
import { TerrainSim } from './TerrainSim';
import { RenderingPipelineSim } from './RenderingPipelineSim';
import { SpatialPartitioningSim } from './SpatialPartitioningSim';

export function SimulationRenderer({ simKey }: { simKey: SimulationKey }) {
  switch (simKey) {
    case 'game-loop':
      return <GameLoopSim />;
    case 'delta-time':
      return <DeltaTimeSim />;
    case 'vectors':
      return <VectorsSim />;
    case 'lerp':
      return <LerpSim />;
    case 'collision':
      return <CollisionSim />;
    case 'physics':
      return <PhysicsSim />;
    case 'pathfinding':
      return <PathfindingSim />;
    case 'state-machine':
      return <StateMachineSim />;
    case 'ecs':
      return <EcsSim />;
    case 'raycasting':
      return <RaycastingSim />;
    case 'particles':
      return <ParticlesSim />;
    case 'terrain':
      return <TerrainSim />;
    case 'rendering-pipeline':
      return <RenderingPipelineSim />;
    case 'spatial-partitioning':
      return <SpatialPartitioningSim />;
    default:
      return null;
  }
}
