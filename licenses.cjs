const fs = require('node:fs')
const packages = ['react', 'react-dom', 'scheduler', '@fontsource-variable/public-sans']
for (const path of Object.keys(require('./dist/meta.json').inputs)) {
  if (!['main.tsx','Archive.tsx'].includes(path) && !packages.some(name=>path.startsWith('node_modules/'+name+'/'))) throw Error(path)
}
fs.unlinkSync('dist/meta.json')
fs.copyFileSync('node_modules/@fontsource-variable/public-sans/files/public-sans-latin-wght-normal.woff2','dist/public.woff2')
fs.writeFileSync('dist/licenses.txt', packages.map(name=>{
  const dir = './node_modules/'+name
  const p = require(dir+'/package.json')
  return [name,p.version,p.license,'https://www.npmjs.com/package/'+name+'/v/'+p.version,fs.readFileSync(dir+'/LICENSE','utf8')].join('\n')
}).join('\n\n'))
