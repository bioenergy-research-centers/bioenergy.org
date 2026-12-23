import { describe, expect, it } from 'vitest';
import { placePlants, plantList, project } from '@/utils/switchgrass';
import data from '@/examples/switchgrass-fuel-and-winter/switchgrass_fuel_and_winter.json';

const plants = plantList(data);

describe('switchgrass data', () => {
  it('turns the notebook columns into plants', () => {
    expect(plants).toHaveLength(630);
    expect(plants.find((plant) => plant.id === 'J016.A')).toMatchObject({
      group: 'Gulf', state: 'Oklahoma', survival: 1, price: 2.28, tons: 18.4, yields: { Texas: 4127 },
    });
  });

  it('lists the hardy plants from cheapest to dearest fuel', () => {
    const hardy = plants.filter((plant) => plant.price !== null && plant.survival === 1);
    hardy.sort((a, b) => a.price - b.price);
    expect(data.best.map((plant) => plant.id)).toEqual(hardy.map((plant) => plant.id));
  });
});

describe('project', () => {
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  it('puts east to the right and north up', () => {
    const [middle, east, north] = [project(38, -90), project(38, -80), project(44, -90)];
    expect(east[0]).toBeGreaterThan(middle[0]);
    expect(north[1]).toBeGreaterThan(middle[1]);
  });

  it('keeps distances close to real ones', () => {
    // Austin, Texas to Hickory Corners, Michigan is about 1,750 km.
    expect(distance(project(30.27, -97.74), project(42.42, -85.38))).toBeGreaterThan(1700);
    expect(distance(project(30.27, -97.74), project(42.42, -85.38))).toBeLessThan(1800);
  });
});

describe('placePlants', () => {
  it('spreads out plants from one place and leaves out those with no origin', () => {
    const place = { lat: 35, lon: -96 };
    const placed = placePlants([place, place, place, { lat: null, lon: null }], 30);
    expect(placed).toHaveLength(3);
    const [a, b, c] = placed;
    expect([a.east, a.north]).toEqual(project(35, -96));
    [[a, b], [a, c], [b, c]].forEach(([p, q]) => {
      expect(Math.hypot(p.east - q.east, p.north - q.north)).toBeGreaterThan(29.9);
    });
  });
});
