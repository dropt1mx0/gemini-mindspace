import { describe, expect, it } from 'vitest';
import {
  computeFibonacciPosition,
  CORE_ANCHOR,
  CORE_KEEP_OUT_RADIUS,
  nodeBoundingRadius,
  relaxMemoryGraphLayout,
  verifyNoCollisions,
} from '../src/spatial/memoryLayout';
import { applyWorldDirective } from '../src/spatial/worldReducer';
import { DEFAULT_ATMOSPHERE, type MemoryEdge, type MemoryNode } from '../src/types/world';

describe('Deterministic Collision-Free Memory Layout', () => {
  it('places 32 nodes via Fibonacci + relaxation with zero pairwise overlaps and respects core keep-out', () => {
    const nodes: MemoryNode[] = Array.from({ length: 32 }, (_, idx) => {
      const importance = (idx % 5) + 1;
      return {
        id: `node-${idx}`,
        title: `Memory ${idx}`,
        summary: `Summary ${idx}`,
        category: 'concept',
        importance,
        prefab: 'crystal',
        position: computeFibonacciPosition(idx, importance),
        createdAt: idx,
        lastFocusedAt: idx,
        colorHex: '#38bdf8',
      };
    });

    const edges: MemoryEdge[] = [];
    for (let i = 1; i < nodes.length; i++) {
      edges.push({
        id: `edge-${i}`,
        fromId: nodes[Math.floor((i - 1) / 2)].id,
        toId: nodes[i].id,
        relation: 'connects',
        strength: 0.85,
        createdAt: i,
      });
    }

    const relaxed = relaxMemoryGraphLayout(nodes, edges);
    const report = verifyNoCollisions(relaxed);

    expect(report.valid).toBe(true);
    expect(report.overlappingPairs).toBe(0);
    expect(report.coreViolations).toBe(0);
    expect(report.minPairwiseClearance).toBeGreaterThanOrEqual(-1e-3);

    for (const node of relaxed) {
      const distCore = Math.hypot(
        node.position[0] - CORE_ANCHOR[0],
        node.position[1] - CORE_ANCHOR[1],
        node.position[2] - CORE_ANCHOR[2],
      );
      expect(distCore).toBeGreaterThanOrEqual(
        CORE_KEEP_OUT_RADIUS + nodeBoundingRadius(node.importance) - 1e-3,
      );
    }
  });

  it('is strictly deterministic across repeated invocations', () => {
    const first = Array.from({ length: 10 }, (_, idx) =>
      computeFibonacciPosition(idx, (idx % 4) + 1),
    );
    const second = Array.from({ length: 10 }, (_, idx) =>
      computeFibonacciPosition(idx, (idx % 4) + 1),
    );
    expect(first).toEqual(second);
  });

  it('materializes WorldDirective spawnMemories without collisions and links edges by title', () => {
    const res1 = applyWorldDirective(
      [],
      [],
      {
        avatarState: 'creating',
        atmosphere: DEFAULT_ATMOSPHERE,
        spawnMemories: [
          {
            title: 'Root Axiom',
            summary: 'First concept',
            category: 'concept',
            importance: 5,
            prefab: 'crystal',
            linkToTitles: [],
          },
          {
            title: 'Derived Shader',
            summary: 'Second concept',
            category: 'project',
            importance: 4,
            prefab: 'tesseract',
            linkToTitles: ['Root Axiom'],
          },
        ],
        linkMemories: [],
      },
      1000,
    );

    expect(res1.nodes).toHaveLength(2);
    expect(res1.edges).toHaveLength(1);
    expect(verifyNoCollisions(res1.nodes).valid).toBe(true);
  });
});
