import {satelliteToMap} from './road-layout.js';

// Manually read from the actual Esri teaching-area image, not the former
// schematic campus water strip. Points follow the visible basin boundary;
// seasonal reeds/shadows and submerged edges remain approximate.
export const MEIHU_SATELLITE_OUTLINE = [
 // The snow cover separates the gridded coves and the wooded bank.
 // Coordinates were then re-read on the registered satellite image.
 [210,540],[268,544],[327,545],[337,520],[316,496],[321,484],
 [348,460],[377,425],[403,395],[412,402],[423,421],
 [423,491],[426,507],[464,510],[485,514],[490,527],[490,548],
 [481,563],[464,578],[445,595],[427,605],[410,630],
 [392,654],[379,693],[363,730],[348,769],[327,805],[311,839],
 [291,872],[285,906],[275,940],[265,972],[260,1005],
 [249,1035],[238,1067],[229,1095],[222,1120],[219,1150],
 [220,1180],[235,1270],[242,1300],
 [258,1360],[270,1420],[280,1452],
 [294,1484],[310,1518],[324,1551],[333,1583],[337,1614],
 [341,1655],[320,1671],[290,1673],[262,1660],[235,1650],
 [229,1622],[245,1589],[245,1558],[230,1528],[211,1508],
 [185,1501],[179,1480],[184,1455],[178,1432],[169,1400],
 [166,1370],[162,1335],[161,1300],[160,1263],[157,1228],
 [153,1200],[161,1172],[161,1144],[164,1110],[170,1078],
 [178,1047],[182,1010],[184,974],[188,938],[193,906],
 [196,875],[188,851],[183,829],[191,804],[199,782],
 [207,760],[222,737],[231,711],[227,687],[224,660],
 [212,625],[212,599],[225,573]
];

export const MEIHU_OUTLINE = MEIHU_SATELLITE_OUTLINE.map(satelliteToMap);

export const MEIHU_EVIDENCE = Object.freeze({
 checked:'2026-11-21',northBasinReference:'assets/campus-photos-2026-11-21/snow-30.jpg',
 source:'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer',
 satellite:'assets/road-alignment/esri-teaching.jpg',
 imageSize:[1872,2400],
 officialMap:'assets/campus-map.jpg',
 attribution:'Esri, Vantor, Earthstar Geographics, and the GIS User Community',
 registration:'Same manual satelliteToMap affine as roads and four named lake bridges; not a survey',
 traceScope:'Visible Meihu basin including north planted grid pool, main channel and water beneath four bridges; coarse seasonal shoreline under reeds/shadows',
 omitted:'Small separate southern rectangular pool; submerged structure, pool depth, exact reed margins and unseen retaining walls',
 waterY:-.15,
 elevationStatus:'Display separation from ground and bridge decks only; no measured elevation or excavated lake-bed claim',
 estimatedDimensions:true,
 observations:'assets/road-alignment/meihu-water-observations.json'
});
