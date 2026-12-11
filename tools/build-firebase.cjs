const path = require('node:path');
require('esbuild').buildSync({ entryPoints:[path.join(__dirname,'../src/firebase-cloud.js')], bundle:true, minify:true, format:'iife', target:['safari16','chrome110'], outfile:path.join(__dirname,'../js/firebase-cloud.js'), nodePaths:[path.join(__dirname,'../node_modules'),...(process.env.REDLINE_NODE_PATH?[process.env.REDLINE_NODE_PATH]:[])] });
