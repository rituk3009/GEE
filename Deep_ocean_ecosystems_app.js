//MB5370 GEE Module Assessment 
//Mapping the world's deep ocean ecosystems 
//03/12/2026

//Part 1: Importing 'ETOPO1' dataset and selecting the 'bedrock' band
var etopo = ee.Image('NOAA/NGDC/ETOPO1');
//print('ETOPO1', etopo); //1 arc minute resolution (coarse)
//print('Bands', etopo.bandNames());

var bedrock = etopo.select('bedrock');   // elevation in metres: ocean is negative
//Map.addLayer(bedrock, {min: -6000, max: 0}, 'Bedrock depth', false);

//Part 2: Building raster layers for each of the major ecosystem types
// Hadal trenches and troughs (deeper than 6000 m)
var hadal = bedrock.lt(-6000).selfMask();

// Abyssal plains (3000 to 6000 m deep)
var abyssal = bedrock.gte(-6000).and(bedrock.lt(-3000)).selfMask();

// Continental and island slopes (250 to 3000 m deep)
var slope_eco = bedrock.gte(-3000).and(bedrock.lt(-250)).selfMask();

// Submarine canyons (deeper than 200 m AND seafloor slope > 6 degrees)
var seafloor_slope = ee.Terrain.slope(bedrock);   // slope in degrees
var canyons = bedrock.lt(-200).and(seafloor_slope.gt(6)).selfMask();

//Setting map layer
Map.setCenter(0, 0, 2);
Map.setOptions('SATELLITE');

//Layers in order 
Map.addLayer(abyssal,   {palette: ['#2b5c8a']}, 'Abyssal plains');
Map.addLayer(slope_eco, {palette: ['#6fb1d6']}, 'Continental & island slopes');
Map.addLayer(hadal,     {palette: ['#662c91']}, 'Hadal trenches & troughs');
Map.addLayer(canyons,   {palette: ['#f2a900']}, 'Submarine canyons');

//Part 3: Adding a vector layer 

//WDPA Dataset 
var wdpa = ee.FeatureCollection('WCMC/WDPA/current/polygons');
//print('Property names', wdpa.first().propertyNames());

//Filtering marine protected areas
//print('REALM values', wdpa.aggregate_array('REALM').distinct());
var mpas = wdpa.filter(ee.Filter.eq('REALM', 'Marine'));
//print('Number of marine PAs', mpas.size());

var mpaLayer = Map.addLayer(mpas.style({color: '#00ff99', fillColor: '00000000', width: 1}),
  {}, 'Marine protected areas', false); //using only outlines; false = off for now since it's slow
  
  
//Part 4: Setting up App panel
var panel = ui.Panel({
  style: {position: 'top-left', padding: '8px 12px', width: '300px'}
});

panel.add(ui.Label('Global deep ocean ecosystems', {
  fontWeight: 'bold', fontSize: '18px', margin: '0 0 6px 0'
}));

panel.add(ui.Label(
  'Major deep ocean ecosystem types, mapped from seafloor depth in ' +
  'NOAA ETOPO1 and classified following the IUCN Global Ecosystem Typology.',
  {fontSize: '12px', margin: '0 0 10px 0'}
));

//Setting up legend rows
function legendRow(color, name) {
  var box = ui.Label('', {
    backgroundColor: color, padding: '8px', margin: '0 8px 4px 0',
    border: '1px solid #888'
  });
  var text = ui.Label(name, {margin: '2px 0 4px 0', fontSize: '12px'});
  return ui.Panel([box, text], ui.Panel.Layout.Flow('horizontal'));
}

panel.add(ui.Label('Legend', {fontWeight: 'bold'}));
panel.add(legendRow('#662c91', 'Hadal trenches and troughs (>6000 m)'));
panel.add(legendRow('#2b5c8a', 'Abyssal plains (3000-6000 m)'));
panel.add(legendRow('#6fb1d6', 'Continental and island slopes (250-3000 m)'));
panel.add(legendRow('#f2a900', 'Submarine canyons (>200 m, slope >6°)'));
panel.add(legendRow('#00ff99', 'Marine protected areas (outline)'));

//Checkbox for MPA layer
var mpaCheck = ui.Checkbox({
  label: 'Show marine protected areas (slow, zoom in)',
  value: false,
  onChange: function(checked) { mpaLayer.setShown(checked); }
});
panel.add(mpaCheck);

// Vector layer explanation
panel.add(ui.Label('About the protected areas layer', {
  fontWeight: 'bold', margin: '10px 0 2px 0'
}));
panel.add(ui.Label(
  'Marine protected areas come from the World Database on Protected Areas ' +
  '(WDPA), filtered to areas in the marine realm. Overlaying them shows how ' +
  'much of each ecosystem sits inside a protected area, which matters for ' +
  'the Convention on Biological Diversity protection targets.',
  {fontSize: '11px', margin: '0 0 6px 0'}
));

// Limitations
panel.add(ui.Label('Limitations', {fontWeight: 'bold', margin: '6px 0 2px 0'}));
panel.add(ui.Label(
  'ETOPO1 has about 1.8 km resolution, so canyons are under-detected. ' +
  'Classes can overlap, so canyons are drawn on top. Shallow shelf areas ' +
  '(0-250 m) are not part of the deep ocean classes and are left unmapped.',
  {fontSize: '11px', margin: '0 0 6px 0'}
));

// Sourcesn
panel.add(ui.Label(
  'Sources: NOAA ETOPO1 (about 1.8 km resolution); UNEP-WCMC and IUCN, ' +
  'Protected Planet: WDPA (non-commercial use).',
  {fontSize: '10px', color: '#555', margin: '10px 0 0 0'}
));

Map.add(panel);