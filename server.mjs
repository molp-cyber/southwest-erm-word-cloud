import http from 'node:http';
import worker from './worker.mjs';
const votes=new Map();
const bucket={
 async put(id,value,{customMetadata}){votes.set(id,{customMetadata})},
 async list(){return {objects:[...votes.values()]}}
};
const server=http.createServer(async(req,res)=>{
 try{
 const chunks=[];let size=0;
 for await(const chunk of req){size+=chunk.length;if(size>1024){res.writeHead(413).end();return}chunks.push(chunk)}
 const request=new Request(new URL(req.url,'http://localhost'),{method:req.method,body:req.method==='POST'?Buffer.concat(chunks):undefined});
 const response=await worker.fetch(request,{BUCKET:bucket});
 res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()))
 }catch{res.writeHead(500).end('Please try again.')}
});
server.on('error',error=>{console.error(error.message);process.exitCode=1});
server.listen(Number(process.env.SWA_PORT||8765),'0.0.0.0',()=>console.log('Classroom cloud is running. Keep this window open. Close it to clear the responses.'));

