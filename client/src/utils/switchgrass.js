// Data helpers for the switchgrass use case.
export const GROUP_COLORS = { Gulf: '#d9650b', Atlantic: '#04652f', Midwest: '#2f6fd0' };

// The study's test gardens that this example uses, placed by town. `column` is where the
// study's data keeps the yield.
export const GARDENS = {
  Texas: { town: 'Austin, Texas', column: 'PKLE_BIOMASS', lat: 30.27, lon: -97.74 },
  Missouri: { town: 'Columbia, Missouri', column: 'CLMB_BIOMASS', lat: 38.95, lon: -92.33 },
  Michigan: { town: 'Hickory Corners, Michigan', column: 'KBSM_BIOMASS', lat: 42.42, lon: -85.38 },
  Nebraska: { town: 'Lincoln, Nebraska', lat: 40.81, lon: -96.7 },
  Dakota: { town: 'Brookings, South Dakota', lat: 44.31, lon: -96.8 },
};

// Turns the notebook's columns into one object per plant.
export function plantList({ groups, plants }) {
  return plants.id.map((id, i) => ({
    id,
    group: groups[plants.group[i]].name,
    state: plants.state[i],
    lat: plants.lat[i],
    lon: plants.lon[i],
    yields: Object.fromEntries(Object.entries(plants.yield_g).map(([garden, g]) => [garden, g[i]])),
    predicted: Object.fromEntries(Object.entries(plants.predicted_g).map(([garden, g]) => [garden, g[i]])),
    survival: plants.survival[i],
    price: plants.price[i],
    tons: plants.tons[i],
  }));
}

// Albers equal-area projection of the contiguous United States. Returns kilometers east and
// north of the middle of the map.
const RADIANS = Math.PI / 180;
const EARTH_KM = 6371;
const [SOUTH, NORTH] = [29.5, 45.5].map((lat) => lat * RADIANS);
const CENTER = { lat: 37.6, lon: -87.5 };
const N = (Math.sin(SOUTH) + Math.sin(NORTH)) / 2;
const C = Math.cos(SOUTH) ** 2 + 2 * N * Math.sin(SOUTH);
const rho = (lat) => (EARTH_KM * Math.sqrt(C - 2 * N * Math.sin(lat * RADIANS))) / N;
export function project(lat, lon) {
  const theta = N * (lon - CENTER.lon) * RADIANS;
  return [rho(lat) * Math.sin(theta), rho(CENTER.lat) - rho(lat) * Math.cos(theta)];
}

// Plants from the same place are set side by side in a small spiral, so all of them show.
const TURN = Math.PI * (3 - Math.sqrt(5));
export function placePlants(plants, spacing) {
  const seen = {};
  return plants.filter((plant) => plant.lat !== null).map((plant) => {
    const place = `${plant.lat},${plant.lon}`;
    const n = seen[place] ?? 0;
    seen[place] = n + 1;
    const [east, north] = project(plant.lat, plant.lon);
    const away = spacing * Math.sqrt(n);
    return { ...plant, east: east + away * Math.cos(n * TURN), north: north + away * Math.sin(n * TURN) };
  });
}
