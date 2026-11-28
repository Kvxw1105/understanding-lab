import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {embed} from './third_party/vibe-learning/embed.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const read=f=>fs.readFileSync(path.join(root,'src',f),'utf8');
const output=read('template.html').replace('__CSS__',()=>read('style.css')+'\n'+read('extended.css')).replace('__DATA__',()=>embed(JSON.parse(read('content.json')))).replace('__MODEL__',()=>read('model.js')).replace('__LAB__',()=>read('lab.js')).replace('__APP__',()=>read('app.js')).replace('__STUDIO__',()=>read('studio.js'));
fs.writeFileSync(path.join(root,'index.html'),output);console.log('Built index.html');
