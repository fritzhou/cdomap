const width = (a, b) => ['interpolate',['linear'],['zoom'], 12, a, 17, b];
export function addRoutes(map, data) {
  map.addSource('routes', { type: 'geojson', data, attribution: 'Routes © Lugar.ph (ODbL)' });
  const before = map.getStyle().layers.find(l => l.type === 'symbol')?.id;
  const line = (id, w, color, extra) => map.addLayer({ id, type: 'line', source: 'routes', ...extra,
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': color, 'line-width': w, 'line-opacity': id === 'routes' ? 0.6 : 1 } }, before);
  line('routes', width(1.2, 3), ['get','color']);
  const none = { filter: ['==', ['get','id'], ''] };
  line('route-casing', width(6, 12), '#fff', none);
  line('route-active', width(3.5, 8), ['get','color'], none);
}
export function highlight(map, id) {
  for (const l of ['route-casing','route-active']) map.setFilter(l, ['==', ['get','id'], id]);
  map.setPaintProperty('routes', 'line-opacity', id ? 0.15 : 0.6);
}
export function setVisible(map, on) {
  for (const l of ['routes','route-casing','route-active']) map.setLayoutProperty(l, 'visibility', on ? 'visible' : 'none');
}
