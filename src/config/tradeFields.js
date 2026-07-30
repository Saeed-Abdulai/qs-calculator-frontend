// Defines the form fields for each trade calculator.
// Fields with type "select" and no static `options` pull their options
// from the backend materials-config at runtime (see optionsKey).

export const tradeDefinitions = [
  {
    trade: "excavation",
    title: "Excavation",
    fields: [
      { name: "length", label: "Length (m)", type: "number" },
      { name: "width", label: "Width (m)", type: "number" },
      { name: "depth", label: "Depth (m)", type: "number" },
      { name: "soilType", label: "Soil Type", type: "select", optionsKey: "excavation.soilTypes" },
      { name: "workingSpaceM", label: "Working Space (m)", type: "number", required: false },
      { name: "backfillPercent", label: "Backfill %", type: "number", required: false }
    ]
  },
  {
    trade: "concrete",
    title: "Concrete Works",
    fields: [
      { name: "length", label: "Length (m)", type: "number" },
      { name: "width", label: "Width (m)", type: "number" },
      { name: "depth", label: "Depth/Thickness (m)", type: "number" },
      { name: "mixRatio", label: "Mix Ratio", type: "select", optionsKey: "concrete.mixRatios" },
      { name: "quantity", label: "Number of Elements", type: "number", required: false, placeholder: "1" },
      { name: "wastagePercent", label: "Wastage %", type: "number", required: false }
    ]
  },
  {
    trade: "blockwork",
    title: "Block / Brick Laying",
    fields: [
      { name: "wallLength", label: "Wall Length (m)", type: "number" },
      { name: "wallHeight", label: "Wall Height (m)", type: "number" },
      { name: "blockType", label: "Block Type", type: "select", optionsKey: "blocks.types" },
      { name: "blockSize", label: "Block Size (inches)", type: "select", optionsKey: "blocks.sizes" },
      { name: "openingsAreaM2", label: "Openings Area (m²)", type: "number", required: false },
      { name: "wastagePercent", label: "Wastage %", type: "number", required: false }
    ]
  },
  {
    trade: "steel",
    title: "Steel / Reinforcement",
    fields: [
      { name: "barSize", label: "Bar Size (mm)", type: "select", optionsKey: "steel.barSizes" },
      { name: "numberOfBars", label: "Number of Bars", type: "number" },
      { name: "barLengthM", label: "Length per Bar (m)", type: "number" },
      { name: "lapPercent", label: "Lap Allowance %", type: "number", required: false },
      { name: "wastagePercent", label: "Wastage %", type: "number", required: false }
    ]
  },
  {
    trade: "roofing",
    title: "Carpentry & Roofing",
    fields: [
      { name: "roofAreaM2", label: "Roof Plan Area (m²)", type: "number" },
      { name: "pitchDegrees", label: "Roof Pitch (degrees)", type: "number", required: false },
      { name: "sheetType", label: "Roofing Sheet Type", type: "select", optionsKey: "carpentryRoofing.roofingSheetTypes" },
      { name: "wastagePercent", label: "Wastage %", type: "number", required: false }
    ]
  },
  {
    trade: "tiling",
    title: "Tiling",
    fields: [
      { name: "areaM2", label: "Area (m²)", type: "number" },
      { name: "tileSize", label: "Tile Size", type: "select", optionsKey: "tiles.sizes" },
      { name: "wastagePercent", label: "Wastage %", type: "number", required: false }
    ]
  },
  {
    trade: "painting",
    title: "Painting & Finishes",
    fields: [
      { name: "areaM2", label: "Area (m²)", type: "number" },
      { name: "paintType", label: "Paint Type", type: "select", optionsKey: "paint.types" },
      { name: "coats", label: "Number of Coats", type: "number", required: false, placeholder: "2" },
      { name: "wastagePercent", label: "Wastage %", type: "number", required: false }
    ]
  },
  {
    trade: "electrical",
    title: "Electrical",
    fields: [
      { name: "numberOfPoints", label: "Number of Points", type: "number" },
      { name: "cableSize", label: "Cable Size", type: "select", optionsKey: "electrical.cableSizes" },
      { name: "cableRunPerPointM", label: "Cable Run per Point (m)", type: "number", required: false },
      { name: "wastagePercent", label: "Wastage %", type: "number", required: false }
    ]
  },
  {
    trade: "plumbing",
    title: "Plumbing",
    fields: [
      { name: "numberOfFixtures", label: "Number of Fixtures", type: "number" },
      { name: "pipeSize", label: "Pipe Size", type: "select", optionsKey: "plumbing.pipeSizes" },
      { name: "pipeMaterial", label: "Pipe Material", type: "select", optionsKey: "plumbing.pipeMaterials" },
      { name: "pipeRunPerFixtureM", label: "Pipe Run per Fixture (m)", type: "number", required: false },
      { name: "wastagePercent", label: "Wastage %", type: "number", required: false }
    ]
  }
];

/** Resolves a dotted optionsKey (e.g. "blocks.sizes") against the materials config,
 *  returning an array of option strings whether the source is an array or an object's keys. */
export function resolveOptions(materialsConfig, optionsKey) {
  if (!materialsConfig || !optionsKey) return [];
  const value = optionsKey.split(".").reduce((obj, key) => obj?.[key], materialsConfig);
  if (!value) return [];
  return Array.isArray(value) ? value : Object.keys(value);
}
