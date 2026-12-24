// Countries of activity shown on the About Us map (country level, not project sites).
// tag: label position [longitude, latitude]; anchor: text alignment; leader: draw a line to the country.
export const PROJECT_COUNTRIES = [
  { id: 'TR', name: 'Türkiye', mapName: 'Turkey', point: [29, 41], tag: [35, 39], hub: true },
  { id: 'BY', name: 'Belarus', mapName: 'Belarus', point: [28, 53.5], tag: [28, 53.3] },
  { id: 'BA', name: 'Bosnia and Herzegovina', mapName: 'Bosnia and Herzegovina', point: [17.8, 44.2], tag: [14.6, 45.6], anchor: 'end', leader: true },
  { id: 'CD', name: 'DR Congo', mapName: 'Democratic Republic of the Congo', point: [23.7, -2.8], tag: [23.4, -3] },
  { id: 'DE', name: 'Germany', mapName: 'Germany', point: [10.5, 51.2], tag: [10.4, 51] },
  { id: 'GE', name: 'Georgia', mapName: 'Georgia', point: [43.5, 42.2], tag: [47.5, 44.6], anchor: 'start', leader: true },
  { id: 'KZ', name: 'Kazakhstan', mapName: 'Kazakhstan', point: [67, 48], tag: [67, 48] },
  { id: 'XK', name: 'Kosovo', mapName: 'Kosovo', point: [20.9, 42.6], tag: [23.4, 39.6], anchor: 'start', leader: true },
  { id: 'ME', name: 'Montenegro', mapName: 'Montenegro', point: [19.2, 42.7], tag: [16.4, 41.2], anchor: 'end', leader: true },
  { id: 'PT', name: 'Portugal', mapName: 'Portugal', point: [-8.1, 39.6], tag: [-8.1, 42.6] },
  { id: 'RO', name: 'Romania', mapName: 'Romania', point: [25, 46], tag: [25, 45.8] },
  { id: 'SA', name: 'Saudi Arabia', mapName: 'Saudi Arabia', point: [45, 24], tag: [45, 23.5] },
  { id: 'UA', name: 'Ukraine', mapName: 'Ukraine', point: [32, 49], tag: [31.5, 49] },
]
