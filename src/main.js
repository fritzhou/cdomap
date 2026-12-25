import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import './ui.css';
import { AREAS, APPROX, CENTER, BOUNDS } from './data/areas.js';
import { loadRoutes } from './data/transport.js';
import { STYLE_URL, restyle } from './map/style.js';
import { addRoutes, highlight, setVisible } from './map/routes.js';

const $ = id => document.getElementById(id);
const notice = text => { $('notice').textContent = text; $('notice').hidden = !text; };
const HOME = { center: CENTER, zoom: 15.3, pitch: 60, bearing: -20 };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const go = opts => map.easeTo({ duration: calm ? 0 : 700, ...opts });
const button = (text, fn, parent) => { const b = document.createElement('button'); b.textContent = text; b.onclick = fn; parent.append(b); return b; };

let map;
try {
  map = new maplibregl.Map({ container: 'map', style: STYLE_URL, ...HOME, maxPitch: 65, maxBounds: BOUNDS, minZoom: 11,
    pixelRatio: Math.min(devicePixelRatio, 1.5), antialias: false, fadeDuration: 0 });
} catch (e) { notice('This device or browser cannot start the 3D map (WebGL is unavailable).'); throw e; }
map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
map.addControl(new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true, timeout: 10000 } }), 'top-right')
  .on('error', () => notice('Location unavailable. Allow location access and try again.'));
map.on('error', e => { console.error(e.error); notice('Some map data failed to load. Check your connection, then reload.'); });
button('Recenter', () => go({ center: CENTER }), $('areas'));
button('Reset view', () => go(HOME), $('areas'));
$('toggle').onclick = () => { const open = $('body').hidden; $('body').hidden = !open; $('toggle').setAttribute('aria-expanded', open); };

map.once('load', async () => {
  restyle(map);
  let data;
  try { data = await loadRoutes(); } catch (e) { console.error(e); return notice('Route data could not be loaded. The map still works.'); }
  addRoutes(map, data);
  $('toggle').textContent = `Jeepney routes (${data.features.length})`;

  const anchors = data.features.flatMap(f => f.properties.anchors ?? []);
  for (const name of AREAS) {
    const a = anchors.find(a => a.name.startsWith(name)) ?? APPROX[name];
    if (a) button(name, () => go({ center: [a.lng, a.lat], zoom: 16 }), $('areas'));
  }

  const select = f => {
    const p = f.properties, parse = v => typeof v === 'string' ? JSON.parse(v) : v ?? [];
    const names = list => parse(list).map(a => a.name).join(' → ') || 'Not provided';
    highlight(map, p.id);
    $('info').replaceChildren(...[['h2', p.name], ['p', `ID: ${p.id}`], ['p', `Outbound: ${names(p.anchors)}`],
      ['p', `Return: ${names(p.return_anchors)}`], ['p', `Status: ${p.status.replaceAll('_', ' ')}`],
      ['p', `Mapped length: ${p.distance_km} km (planned: ${p.planned_length_km} km)`]]
      .map(([tag, text]) => Object.assign(document.createElement(tag), { textContent: text })));
    if (/^https:/.test(p.source_url)) $('info').append(Object.assign(document.createElement('a'), { href: p.source_url, target: '_blank', rel: 'noopener', textContent: 'Source' }));
    $('body').hidden = false; $('toggle').setAttribute('aria-expanded', true);
    const b = new maplibregl.LngLatBounds();
    f.geometry.coordinates.forEach(c => b.extend(c));
    map.fitBounds(b, { padding: 40, pitch: 45, duration: calm ? 0 : 700 });
  };
  const render = q => {
    $('list').replaceChildren();
    for (const f of data.features) {
      const p = f.properties;
      if (!`${p.number} ${p.name} ${(p.anchors ?? []).map(a => a.name)}`.toLowerCase().includes(q)) continue;
      const li = document.createElement('li');
      button(`${p.number}: ${p.name}`, () => select(f), li).style.borderLeftColor = p.color;
      $('list').append(li);
    }
  };
  render('');
  $('search').oninput = e => render(e.target.value.trim().toLowerCase());
  $('visible').onchange = e => setVisible(map, e.target.checked);
  map.on('click', e => {
    if (!$('visible').checked) return;
    const { x, y } = e.point;
    const hit = map.queryRenderedFeatures([[x-8, y-8], [x+8, y+8]], { layers: ['routes'] })[0];
    if (hit) select(data.features.find(f => f.properties.id === hit.properties.id));
  });
});
