#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {paths,applyBundle,equal} from '../assets/catalog-core.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const args=process.argv.slice(2),i=args.indexOf('--bundle'),write=args.includes('--write');
const read=(dir,k)=>JSON.parse(fs.readFileSync(path.join(dir,paths[k]),'utf8'));
const load=dir=>Object.fromEntries(Object.keys(paths).map(k=>[k,read(dir,k)]));
const output=(dir,k,value)=>fs.writeFileSync(path.join(dir,paths[k]),JSON.stringify(value,null,2)+'\n');
try{
 if(i<0||!args[i+1]||args[i+1].startsWith('--'))throw Error('用法：node scripts/nanko-publish.mjs --bundle nanko-publish.json [--write]');
 const bundle=JSON.parse(fs.readFileSync(path.resolve(args[i+1]),'utf8')),current=load(root),next=applyBundle(current,bundle);
 const changed=Object.keys(paths).filter(k=>!equal(current[k],next[k]));
 console.log('待修改資料檔：'+(changed.map(k=>paths[k]).join('、')||'無（已套用）'));
 if(!changed.length)process.exit(0);
 // Test the proposed complete site in an isolated directory before changing the working tree.
 const stage=fs.mkdtempSync(path.join(os.tmpdir(),'nanko-publish-'));
 try{
  const exclude=new Set(['.git','_site','node_modules']);
  fs.cpSync(root,stage,{recursive:true,filter:p=>p===root||(!exclude.has(path.basename(p))&&!path.basename(p).startsWith('.nanko-backup-'))});
  for(const k of changed)output(stage,k,next[k]);
  for(const script of ['scripts/build.mjs','scripts/check.mjs','scripts/package.mjs']){
   const result=spawnSync(process.execPath,[path.join(stage,script)],{cwd:stage,stdio:'inherit'});
   if(result.status!==0)throw Error('隔離驗證失敗：'+script);
  }
 }finally{fs.rmSync(stage,{recursive:true,force:true});}
 if(!write){console.log('預覽通過，尚未修改任何檔案。加 --write 才會套用。');process.exit(0);}
 // Recheck all inputs after validation; never overwrite a concurrent edit.
 const fresh=load(root);if(!equal(fresh,current))throw Error('驗證期間本機資料已變動，停止寫入');
 const backup=fs.mkdtempSync(path.join(root,'.nanko-backup-publish-'));
 for(const k of changed){const dest=path.join(backup,paths[k]);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,paths[k]),dest);}
 try{for(const k of changed){const dest=path.join(root,paths[k]),tmp=dest+'.publish-tmp';fs.writeFileSync(tmp,JSON.stringify(next[k],null,2)+'\n',{flag:'wx'});fs.renameSync(tmp,dest);}}
 catch(e){for(const k of changed)fs.copyFileSync(path.join(backup,paths[k]),path.join(root,paths[k]));throw e;}
 console.log('資料已套用至工作目錄，備份：'+backup);
 console.log('請檢查 git diff，再提交相關資料檔。程式不自動提交或推送。');
}catch(e){console.error('停止發布：'+e.message);process.exitCode=1;}
