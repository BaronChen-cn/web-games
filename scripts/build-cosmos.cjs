// Run from repository root with esbuild 0.28.2. Commit the browser bundle for static hosting.
require('esbuild').buildSync({
 entryPoints:['cosmos/main.ts'],
 bundle:true,
 outfile:'cosmos/game.js'
})
