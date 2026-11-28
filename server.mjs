import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {configuration,runTutor,runDraft} from './lib/providers.mjs';
const root=new URL('./',import.meta.url);
export async function createLabServer({env=process.env,fetcher}={}){
  const app=await readFile(new URL('index.html',root));
  const content=JSON.parse(await readFile(new URL('src/content.json',root),'utf8'));
  let model; try{model=configuration(env);}catch{model=null;}
  return createServer(async (req,res)=>{
    const send=(code,value)=>{if(!res.destroyed&&!res.headersSent){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));}};
    const port=res.socket.localPort;
    if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host))return send(403,{error:'host'});
    if(req.url==='/'&&['GET','HEAD'].includes(req.method)){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"});
      return res.end(req.method==='HEAD'?undefined:app);
    }
    if(!['/api/tutor','/api/draft'].includes(req.url)||req.method!=='POST')return send(404,{error:'not_found'});
    if(req.headers.origin!=='http://'+req.headers.host)return send(403,{error:'origin'});
    if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))return send(415,{error:'type'});
    const controller=new AbortController();
    res.on('close',()=>controller.abort());
    let bytes=0, body, chunks=[];
    try{
      for await(const chunk of req){bytes+=chunk.length;if(bytes>30000){send(413,{error:'size'});return;}chunks.push(chunk);}
      body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
    }catch{return send(400,{error:'input'});}
    const draft=req.url==='/api/draft';
    const topic=content.topics.find(t=>t.id===body?.topic);
    if(draft&&(typeof body?.source!=='string'||body.source.trim().length<20||body.source.length>6500))return send(400,{error:'input'});
    if(!draft&&(!topic||!['retell','followup'].includes(body?.kind)||typeof body.text!=='string'||!body.text.trim()||body.text.length>(body.kind==='retell'?2000:800)||(body.kind==='followup'&&!Object.hasOwn(topic.anchorNotes,body.anchor))))return send(400,{error:'input'});
    try{
      const opts={signal:controller.signal,fetcher};const result=draft?await runDraft(model,body.source,opts):await runTutor(model,topic,body,opts);send(200,result);
    }catch(e){
      const codes={not_configured:503,timeout:504,auth:502,rate_limit:429,invalid_output:502,cancelled:499,unavailable:502};
      const error=Object.hasOwn(codes,e.code)?e.code:'unavailable';send(codes[error],{error});
    }
  });
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
  const port=Number(process.env.ULAB_PORT||4179);
  if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid ULAB_PORT');
  (await createLabServer()).listen(port,'127.0.0.1',()=>console.log('Understanding Lab → http://127.0.0.1:'+port));
}
