// World map data and building placements

import { BUILDING_DEFS, type BuildingDef } from './pixelArt';

export const TILE_PX = 32;
export const MAP_COLS = 36;
export const MAP_ROWS = 28;

export type TileKind = 'grass' | 'dirt' | 'path' | 'stone_path' | 'water';

export interface MapTile {
  kind: TileKind;
  seed: number;
}

export interface PlacedBuilding {
  def: BuildingDef;
  col: number;
  row: number;
}

export interface Decoration {
  col: number;
  row: number;
  type: 'tree' | 'bush' | 'rock' | 'flower' | 'mushroom' | 'well' | 'barrel' | 'chest' | 'campfire' | 'sign' | 'crop' | 'pond';
  variant: number;
  solid: boolean;
  zOffset: number; // pixel offset from tile top for draw order (usually = row * TILE_PX + zOffset)
}

// Raw map: each char = tile kind
// G=grass D=dirt P=path S=stone_path W=water
// 36 wide × 28 tall
const RAW: string[] = [
//0         1         2         3    
//0123456789012345678901234567890123 56
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT', // 0
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 1
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 2
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 3
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 4
  'TGGGGGPPPPPPPPPPPPPPPPPGGGGGGGGT', // 5  path across top
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 6
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 7
  'TGGGSSPPPSSPPPSSPPPSSPPPSSGGGGGT', // 8  stone + path crossroads
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 9
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 10
  'TGGGGGPPPPPPPPPPPPPPPPPGGGGGGGGT', // 11 middle path
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 12
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 13
  'TGGGSSPPPSSPPPSSPPPSSPPPSSGGGGGT', // 14 lower crossroads
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 15
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 16
  'TGGGGGPPPPPPPPPPPPPPPPPGGGGGGGGT', // 17 lower path
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 18
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 19
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 20
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 21
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 22
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 23
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 24
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 25
  'TGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGT', // 26
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT', // 27
];

// Parse raw map into tiles
function parseTile(ch: string, col: number, row: number): MapTile {
  const seed = col * 31 + row * 17;
  switch (ch) {
    case 'D': return { kind: 'dirt', seed };
    case 'P': return { kind: 'path', seed };
    case 'S': return { kind: 'stone_path', seed };
    case 'W': return { kind: 'water', seed };
    default:  return { kind: 'grass', seed };
  }
}

export const WORLD_MAP: MapTile[][] = RAW.map((row, ri) =>
  row.split('').map((ch, ci) => parseTile(ch, ci, ri))
);

// Buildings placed on the map (col = left edge, row = top edge)
export const PLACED_BUILDINGS: PlacedBuilding[] = [
  { def: BUILDING_DEFS.find(b => b.id === 'house')!,       col: 13, row: 2  },
  { def: BUILDING_DEFS.find(b => b.id === 'shop')!,        col: 2,  row: 6  },
  { def: BUILDING_DEFS.find(b => b.id === 'blacksmith')!,  col: 2,  row: 12 },
  { def: BUILDING_DEFS.find(b => b.id === 'hunting')!,     col: 26, row: 6  },
  { def: BUILDING_DEFS.find(b => b.id === 'quests')!,      col: 27, row: 12 },
  { def: BUILDING_DEFS.find(b => b.id === 'inventory')!,   col: 13, row: 15 },
  { def: BUILDING_DEFS.find(b => b.id === 'equipment')!,   col: 19, row: 15 },
];

// Decorations
export const DECORATIONS: Decoration[] = [
  // Border trees (outer ring) - already handled via 'T' tiles = solid grass

  // Cherry blossom grove - top left
  { col: 1, row: 1, type: 'tree', variant: 2, solid: true, zOffset: 0 },
  { col: 2, row: 2, type: 'tree', variant: 2, solid: true, zOffset: 0 },
  { col: 1, row: 3, type: 'tree', variant: 2, solid: true, zOffset: 0 },
  { col: 3, row: 1, type: 'tree', variant: 2, solid: true, zOffset: 0 },

  // Pine trees - top right
  { col: 31, row: 1, type: 'tree', variant: 0, solid: true, zOffset: 0 },
  { col: 32, row: 2, type: 'tree', variant: 0, solid: true, zOffset: 0 },
  { col: 33, row: 1, type: 'tree', variant: 0, solid: true, zOffset: 0 },
  { col: 34, row: 3, type: 'tree', variant: 1, solid: true, zOffset: 0 },

  // Oak trees - bottom left
  { col: 1, row: 20, type: 'tree', variant: 1, solid: true, zOffset: 0 },
  { col: 2, row: 21, type: 'tree', variant: 1, solid: true, zOffset: 0 },
  { col: 1, row: 23, type: 'tree', variant: 2, solid: true, zOffset: 0 },
  { col: 3, row: 22, type: 'tree', variant: 0, solid: true, zOffset: 0 },

  // Bottom right trees
  { col: 32, row: 20, type: 'tree', variant: 0, solid: true, zOffset: 0 },
  { col: 33, row: 22, type: 'tree', variant: 1, solid: true, zOffset: 0 },
  { col: 34, row: 21, type: 'tree', variant: 2, solid: true, zOffset: 0 },

  // Scattered single trees
  { col: 9,  row: 2,  type: 'tree', variant: 1, solid: true, zOffset: 0 },
  { col: 10, row: 4,  type: 'tree', variant: 2, solid: true, zOffset: 0 },
  { col: 22, row: 2,  type: 'tree', variant: 0, solid: true, zOffset: 0 },
  { col: 24, row: 4,  type: 'tree', variant: 1, solid: true, zOffset: 0 },
  { col: 8,  row: 19, type: 'tree', variant: 2, solid: true, zOffset: 0 },
  { col: 25, row: 19, type: 'tree', variant: 0, solid: true, zOffset: 0 },
  { col: 7,  row: 21, type: 'tree', variant: 1, solid: true, zOffset: 0 },
  { col: 26, row: 21, type: 'tree', variant: 2, solid: true, zOffset: 0 },

  // Koi pond - center right area
  { col: 21, row: 9,  type: 'pond', variant: 0, solid: true, zOffset: 0 },
  { col: 22, row: 9,  type: 'pond', variant: 0, solid: true, zOffset: 0 },
  { col: 21, row: 10, type: 'pond', variant: 0, solid: true, zOffset: 0 },
  { col: 22, row: 10, type: 'pond', variant: 0, solid: true, zOffset: 0 },

  // Rocks around pond
  { col: 20, row: 9,  type: 'rock', variant: 0, solid: true, zOffset: 16 },
  { col: 23, row: 10, type: 'rock', variant: 1, solid: true, zOffset: 16 },
  { col: 20, row: 11, type: 'rock', variant: 0, solid: true, zOffset: 16 },

  // Well - village center
  { col: 17, row: 11, type: 'well', variant: 0, solid: true, zOffset: 0 },

  // Campfire
  { col: 17, row: 13, type: 'campfire', variant: 0, solid: false, zOffset: 16 },

  // Barrels near buildings
  { col: 7,  row: 8,  type: 'barrel', variant: 0, solid: true, zOffset: 16 },
  { col: 7,  row: 14, type: 'barrel', variant: 0, solid: true, zOffset: 16 },
  { col: 25, row: 8,  type: 'barrel', variant: 0, solid: true, zOffset: 16 },

  // Chest
  { col: 25, row: 14, type: 'chest', variant: 0, solid: true, zOffset: 16 },

  // Signs along paths
  { col: 10, row: 11, type: 'sign', variant: 0, solid: false, zOffset: 12 },
  { col: 20, row: 11, type: 'sign', variant: 0, solid: false, zOffset: 12 },

  // Bushes
  { col: 8,  row: 6,  type: 'bush', variant: 1, solid: true, zOffset: 20 },
  { col: 9,  row: 7,  type: 'bush', variant: 0, solid: false, zOffset: 20 },
  { col: 24, row: 6,  type: 'bush', variant: 2, solid: false, zOffset: 20 },
  { col: 10, row: 17, type: 'bush', variant: 1, solid: false, zOffset: 20 },
  { col: 24, row: 17, type: 'bush', variant: 0, solid: false, zOffset: 20 },

  // Flowers
  { col: 9,  row: 5,  type: 'flower', variant: 0, solid: false, zOffset: 24 },
  { col: 11, row: 6,  type: 'flower', variant: 1, solid: false, zOffset: 24 },
  { col: 23, row: 5,  type: 'flower', variant: 2, solid: false, zOffset: 24 },
  { col: 23, row: 9,  type: 'flower', variant: 3, solid: false, zOffset: 24 },
  { col: 9,  row: 16, type: 'flower', variant: 2, solid: false, zOffset: 24 },
  { col: 24, row: 15, type: 'flower', variant: 0, solid: false, zOffset: 24 },
  { col: 12, row: 3,  type: 'flower', variant: 1, solid: false, zOffset: 24 },

  // Mushrooms
  { col: 6,  row: 4,  type: 'mushroom', variant: 0, solid: false, zOffset: 24 },
  { col: 28, row: 4,  type: 'mushroom', variant: 0, solid: false, zOffset: 24 },
  { col: 6,  row: 20, type: 'mushroom', variant: 0, solid: false, zOffset: 24 },

  // Crops - bottom areas
  { col: 2,  row: 20, type: 'crop', variant: 0, solid: false, zOffset: 0 },
  { col: 3,  row: 20, type: 'crop', variant: 1, solid: false, zOffset: 0 },
  { col: 2,  row: 21, type: 'crop', variant: 2, solid: false, zOffset: 0 },
  { col: 3,  row: 21, type: 'crop', variant: 0, solid: false, zOffset: 0 },
  { col: 29, row: 20, type: 'crop', variant: 1, solid: false, zOffset: 0 },
  { col: 30, row: 20, type: 'crop', variant: 2, solid: false, zOffset: 0 },
  { col: 29, row: 21, type: 'crop', variant: 0, solid: false, zOffset: 0 },
  { col: 30, row: 21, type: 'crop', variant: 1, solid: false, zOffset: 0 },
];

// Solid tile lookup (all 'T' border tiles are solid, building footprints, solid decorations)
const SOLID_TILES = new Set<string>();

function initSolid() {
  for (let r = 0; r < MAP_ROWS; r++) {
    const rowStr = RAW[r] ?? '';
    for (let c = 0; c < MAP_COLS; c++) {
      if (rowStr[c] === 'T') SOLID_TILES.add(`${c},${r}`);
    }
  }
  for (const pb of PLACED_BUILDINGS) {
    for (let r = pb.row; r < pb.row + pb.def.rows; r++) {
      for (let c = pb.col; c < pb.col + pb.def.cols; c++) {
        SOLID_TILES.add(`${c},${r}`);
      }
    }
  }
  for (const d of DECORATIONS) {
    if (d.solid) SOLID_TILES.add(`${d.col},${d.row}`);
  }
}
initSolid();

export function isSolid(col: number, row: number): boolean {
  return SOLID_TILES.has(`${col},${row}`);
}

// Find nearby building for interaction
export function getNearbyBuilding(playerCol: number, playerRow: number): PlacedBuilding | null {
  for (const pb of PLACED_BUILDINGS) {
    if (!pb.def.panel) continue;
    // Within 1 tile of building border
    if (
      playerCol >= pb.col - 1 && playerCol <= pb.col + pb.def.cols &&
      playerRow >= pb.row - 1 && playerRow <= pb.row + pb.def.rows
    ) {
      return pb;
    }
  }
  return null;
}

export const PLAYER_START = { col: 17, row: 11 };
