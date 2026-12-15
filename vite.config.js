import pkg from './package.json' with {type:'json'}
export default {plugins:[{name:'version',transformIndexHtml:{order:'pre',handler:html=>html.replace('%VERSION%',pkg.version)}}]}
