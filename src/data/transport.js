import jeepney from './routes/cdo_jeepney_network.geojson?url';
// Add motorela, multicab, tricycle or bus here once real geometry exists.
export const MODES = [{ id: 'jeepney', url: jeepney }];
export async function loadRoutes() {
  const out = [];
  for (const m of MODES) {
    const res = await fetch(m.url);
    if (!res.ok) throw new Error(`${m.id}: HTTP ${res.status}`);
    for (const f of (await res.json()).features ?? [])
      if (f.geometry?.type === 'LineString') { f.properties.mode = m.id; out.push(f); }
  }
  return { type: 'FeatureCollection', features: out };
}
