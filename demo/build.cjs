const fs=require('node:fs'), path=require('node:path')
process.chdir(path.join(__dirname,'..'))
const out='dist-demo/demo-01-v1-3/'
fs.mkdirSync(out,{recursive:true})
const {metafile}=require('esbuild').buildSync({entryPoints:['demo/App.tsx'],outfile:out+'demo.js',bundle:true,minify:true,jsx:'automatic',metafile:true,legalComments:'inline'})
const packages=['react','react-dom','scheduler','@fontsource-variable/public-sans']
for(const item of Object.keys(metafile.inputs)){
 if(!['demo/App.tsx','demo/Cost.tsx','demo/weather.ts'].includes(item)&&!packages.some(p=>item.startsWith('node_modules/'+p+'/')))throw Error(item)
}
for(const item of ['demo/index.html','public/mark.svg'])fs.copyFileSync(item,out+path.basename(item))
fs.copyFileSync('node_modules/@fontsource-variable/public-sans/files/public-sans-latin-wght-normal.woff2',out+'public.woff2')
fs.writeFileSync(out+'demo.css',['demo/base.css','demo/cost.css'].map(x=>fs.readFileSync(x,'utf8')).join('\n'))
fs.writeFileSync(out+'licenses.txt',packages.map(p=>{
 const dir='node_modules/'+p
 const meta=JSON.parse(fs.readFileSync(dir+'/package.json','utf8'))
 return [p,meta.version,meta.license,'https://www.npmjs.com/package/'+p+'/v/'+meta.version,fs.readFileSync(dir+'/LICENSE','utf8')].join('\n')
}).join('\n\n'))
const allow=['demo.css','demo.js','index.html','licenses.txt','mark.svg','public.woff2']
if(fs.readdirSync(out).sort().join()!==allow.join())throw Error('Unexpected output')
for(const f of allow)if(fs.lstatSync(out+f).isSymbolicLink()||/\/Users\/|PRIVATE KEY|ghp_|github_pat_|00-learning|AGENTS\.md|archive\.json|pilot\.py/.test(fs.readFileSync(out+f,'utf8')))throw Error(f)
