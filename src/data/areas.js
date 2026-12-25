// Camera targets are looked up from anchors in the route dataset, not typed by hand.
export const AREAS = ['Divisoria','Cogon','Carmen','Lapasan'];
export const CENTER = [124.6446, 8.4775];
export const BOUNDS = [[124.45, 8.28], [124.85, 8.65]];
// Approximate camera targets for areas with no dataset anchor. Not stops or route data.
export const APPROX = { Lapasan: { lng: 124.662, lat: 8.482 } };
