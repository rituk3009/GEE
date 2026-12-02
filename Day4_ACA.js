// WORKSHOP 4
// ALLEN CORAL ATLAS
// 18/11/2026n

// 1. Global variables
var distance = 800; //meters we're allowed to snorkel from the station

// 2. Research station locations
Map.setOptions('SATELLITE');
//Map.setCenter(151.91400746, -23.44100605, 17); //Heron Island 
//Map.setCenter(148.95757924, -20.34639327, 14); //Hamilton Island
//Map.setCenter(145.44647541, -14.66767257, 14); //Lizard Island
//Map.setCenter(148.81555647, -20.25161732, 16); //Daydream Island
//Map.setCenter(146.49992691, -18.63411616, 13); //Orpheus Island
//Map.setCenter(123.0096217989271, -16.452379359605153, 17); //Kimberly Marine Research Station
//Map.setCenter(-157.78807729489125, 21.432751687764625, 17); //HIMB
//Map.setCenter(119.93876035356234, 16.507382907343416, 12); //University of Philippines Marine Research Institute
//Map.setCenter(73.51506264201363, 4.176519781700123, 16.5); //Maldives Marine Research Institute
//Map.setCenter(98.40864903401346, 7.802013464015047, 15); //Phuket Marine Biological Center

var field_stations = ee.FeatureCollection([Heron, Orpheus, Hamilton, Lizard, Daydream, PMBC, HIMB, MMRI, UPMSI, Kimberly])
print('field_stations', field_stations)
// 3. Vector operations


// 4. ACA operations
var aca_data = ee.Image("ACA/reef_habitat/v2_0"); //import Allen Coral Atlas
print('aca_data', aca_data)
var benthic = aca_data.select('benthic')
print('benthic', benthic)

var coral_only = benthic.eq(15).selfMask()
print('coral_only', coral_only)
Map.addLayer(coral_only, {palette:['f42272']}, 'Coral only')

//buffer to corals only around 1st research station
//var first_station = ee.Feature(field_stations.first());
//var buffered = first_station.buffer(distance);   //800m buffer around station
//print('First station', first_station);
//print('Buffered', buffered);
//Map.addLayer(buffered, {color: 'red'}, 'Station 1 buffer 800m');
//Map.centerObject(buffered, 13)

// Function that takes ONE feature and returns its buffer
var buffered = function(feature) {
  var buffered = feature.buffer(800);   // 800 m radius
  return buffered;
};

// Apply it to every station
var bufferedStations = field_stations.map(buffered);

// Check out the result
print('Buffered stations', bufferedStations);
Map.addLayer(bufferedStations, {color: 'red'}, 'Buffered stations (800 m)');

//Calculating area of coral close to all research stations
var coral_area_m2 = coral_only.multiply(ee.Image.pixelArea())

var coral_area = coral_area_m2.reduceRegions({
  reducer:ee.Reducer.sum(),
  collection: bufferedStations,
  scale: 5
})

// 5. Exports/results
print('coral_area', coral_area)
Map.addLayer(coral_area, {color:"green"}, 'coral_area');
print('Most Coral', coral_area.sort('sum', false).limit(1))
print('Least Coral', coral_area.sort('sum', true).limit(1))

Export.table.toDrive({
  collection:coral_area,
  description: 'exportToDrive', //export to drive only works on feature collections
  fileNamePrefix: 'research_stations',
  fileFormat: 'CSV'
})

var geometry = bufferedStations.geometry() //var for geometry around buffered stations
var coral_stations = aca_data.select('benthic').clip(geometry); //clipping aca_data around buffered stations
Map.addLayer(coral_stations, {min: 11, max: 18, palette: ['ffffbe', 'e0d05e', 'b19600', '668438', 'ff6161', '9bcc4f']}, 'coral_stations');

// Export.image.toDrive({
//   image: coral_stations,
//   description: 'exportImageToDrive',
//   fileNamePrefix: 'aca_stations',
//   region: geometry,
//   fileFormat: 'GeoTIFF',
//   scale: 5,
//   maxValue: 1e16
// });