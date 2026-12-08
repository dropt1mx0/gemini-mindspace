import { describe, expect, it } from 'vitest';
import {
  normalizeWorldDirective,
  parseGeminiAgentResponse,
} from '../src/protocols/worldDirectiveSchema';
import {
  createSeedWorldSnapshot,
  exportWorldToJson,
  validateAndMigrateSnapshot,
} from '../src/storage/worldStorage';
import { DEFAULT_ATMOSPHERE } from '../src/types/world';

describe('WorldDirective Schema & Snapshot Validation', () => {
  it('sanitizes out-of-range values and invalid hex colors while discarding raw coordinates', () => {
    const rawPayload = JSON.stringify({
      reply: 'Переключаю атмосферу.',
      directive: {
        avatarState: 'creating',
        atmosphere: {
          mood: 'analytical',
          primaryColor: 'not-a-hex',
          secondaryColor: '#112233',
          accentColor: '#AABBCC',
          particleSpeed: 999,
          particleTurbulence: -5,
          bloomIntensity: 50,
          coreGeometry: 'torus_knot',
          corePulseRate: 0.01,
        },
        spawnMemories: [
          {
            title: 'Quantum Mesh',
            summary: 'Procedural geometry node',
            category: 'project',
            importance: 99,
            prefab: 'tesseract',
            linkToTitles: ['Ядро Сознания'],
            position: [123, 456, 789], // Forbidden raw coordinates must be stripped
            geometryCode: 'alert(1)', // Forbidden geometry code must be stripped
          },
        ],
        linkMemories: [],
      },
    });

    const parsed = parseGeminiAgentResponse(rawPayload, DEFAULT_ATMOSPHERE, 'gemini-3.5-flash');

    expect(parsed.reply).toBe('Переключаю атмосферу.');
    expect(parsed.directive.atmosphere.primaryColor).toBe(DEFAULT_ATMOSPHERE.primaryColor);
    expect(parsed.directive.atmosphere.accentColor).toBe('#aabbcc');
    expect(parsed.directive.atmosphere.particleSpeed).toBe(4.0);
    expect(parsed.directive.atmosphere.particleTurbulence).toBe(0.05);
    expect(parsed.directive.atmosphere.bloomIntensity).toBe(2.0);
    expect(parsed.directive.atmosphere.corePulseRate).toBe(0.5);

    const spawned = parsed.directive.spawnMemories[0] as unknown as Record<string, unknown>;
    expect(spawned.importance).toBe(5);
    expect(spawned.position).toBeUndefined();
    expect(spawned.geometryCode).toBeUndefined();
  });

  it('round-trips a WorldSnapshot through JSON export and validated import', () => {
    const seed = createSeedWorldSnapshot();
    const json = exportWorldToJson(seed);
    const restored = validateAndMigrateSnapshot(JSON.parse(json));

    expect(restored.version).toBe(1);
    expect(restored.nodes).toHaveLength(seed.nodes.length);
    expect(restored.edges).toHaveLength(seed.edges.length);
    expect(restored.messages).toHaveLength(seed.messages.length);
  });

  it('normalizes malformed directive objects safely', () => {
    const dir = normalizeWorldDirective({ avatarState: 'unknown', spawnMemories: [{}] });
    expect(dir.avatarState).toBe('speaking');
    expect(dir.spawnMemories).toHaveLength(0);
  });
});
