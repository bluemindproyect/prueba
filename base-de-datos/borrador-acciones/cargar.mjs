// Permite importar los .ts/.tsx del juego desde node, para dibujar las posturas fuera del navegador.
import { registerHooks, createRequire } from 'node:module';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'); const req=createRequire(RAIZ+'/package.json'); const ts=req('typescript');
registerHooks({
  resolve(s,ctx,next){
    if(s.startsWith('@/')) s=pathToFileURL(path.join(RAIZ,'src',s.slice(2))).href;
    if((s.startsWith('.')||s.startsWith('file:'))){
      const base=s.startsWith('file:')?fileURLToPath(s):path.resolve(path.dirname(fileURLToPath(ctx.parentURL)),s);
      for(const x of [base,base+'.ts',base+'.tsx',base+'/index.ts']) if(fs.existsSync(x)&&fs.statSync(x).isFile()) return {url:pathToFileURL(x).href,shortCircuit:true};
    } else if(['react','react-dom','react/jsx-runtime','react-dom/server'].includes(s)) return {url:pathToFileURL(req.resolve(s)).href,shortCircuit:true};
    return next(s,ctx);
  },
  load(url,ctx,next){
    if(/\.tsx?$/.test(url)&&url.startsWith(pathToFileURL(RAIZ).href)){
      const src=fs.readFileSync(fileURLToPath(url),'utf8');
      const o=ts.transpileModule(src,{compilerOptions:{module:'ESNext',target:'ES2022',jsx:'react-jsx',verbatimModuleSyntax:false}});
      return {format:'module',source:o.outputText,shortCircuit:true};
    }
    if(url.endsWith('.json')&&url.startsWith(pathToFileURL(RAIZ).href)) return {format:'module',source:'export default '+fs.readFileSync(fileURLToPath(url),'utf8'),shortCircuit:true};
    if(url.endsWith('.css')) return {format:'module',source:'export default new Proxy({}, {get:(_, k)=>String(k)})',shortCircuit:true};
    return next(url,ctx);
  }
});
