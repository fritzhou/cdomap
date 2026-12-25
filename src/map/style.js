export const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';
export function restyle(map) {
  const src = 'openmaptiles';
  const label = map.getStyle().layers.find(l => l.type === 'symbol')?.id;
  const fill = (id, layer, color, filter) => map.addLayer(
    { id, type: 'fill', source: src, 'source-layer': layer, ...(filter && { filter }), paint: { 'fill-color': color } },
    map.getLayer('waterway') ? 'waterway' : label);
  fill('sage-green', 'landcover', '#c4d3b5', ['in', ['get','class'], ['literal', ['grass','wood']]]);
  fill('sage-park', 'park', '#c4d3b5');
  if (map.getLayer('water')) map.setPaintProperty('water', 'fill-color', '#b7d0dc');
  if (map.getLayer('building')) map.setLayoutProperty('building', 'visibility', 'none');
  map.setLight({ anchor: 'map', position: [1.3, 210, 35], intensity: 0.4 });
  map.addLayer({ id: 'buildings-3d', type: 'fill-extrusion', source: src, 'source-layer': 'building', minzoom: 14,
    filter: ['!=', ['get','hide_3d'], true],
    paint: { 'fill-extrusion-color': ['interpolate',['linear'],['coalesce',['get','render_height'],5], 0,'#e4e4e2', 40,'#f8f8f7'],
      'fill-extrusion-height': ['coalesce',['get','render_height'],5],
      'fill-extrusion-base': ['coalesce',['get','render_min_height'],0],
      'fill-extrusion-vertical-gradient': true } }, label);
}
