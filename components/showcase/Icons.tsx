const paths = {
  right: 'M4 12h16m-7-7 7 7-7 7',
  diagonal: 'M5 19 19 5M6 5h13v13',
  plus: 'M4 12h16M12 4v16',
  close: 'M5 5l14 14M19 5 5 19',
  down: 'M12 3v18m-6-6 6 6 6-6',
  up: 'M12 21V3m-6 6 6-6 6 6',
  replay: 'M4 5v6h6M4 11a8.2 8.2 0 1 1 1 5',
  zoom: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
}

export function Icon({name, size = 16}: {name: keyof typeof paths, size?: number}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}
