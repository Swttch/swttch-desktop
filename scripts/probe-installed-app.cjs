// Runs only on disposable hosted Windows/Linux runners, never on a user's desktop.
const { spawn, execFileSync } = require('node:child_process');
const { mkdtempSync, readdirSync, readFileSync, rmSync } = require('node:fs');
const { join, resolve } = require('node:path');
const { tmpdir } = require('node:os');
const { once } = require('node:events');
async function main() {
 if (!process.env.GITHUB_ACTIONS || !['win32','linux'].includes(process.platform)) throw new Error('Installed-app smoke requires a disposable Windows/Linux GitHub runner');
 const root=resolve(__dirname,'..'), home=mkdtempSync(join(tmpdir(),'swttch-installed-'));
 const directory=join(root,'artifacts/release');
 const metadata=JSON.parse(readFileSync(join(directory,process.platform==='win32'?'windows-x64.json':'linux-x64.json')));
 let executable, child;
 try {
  if(process.platform==='win32') {
   const installation=join(home,'app');
   execFileSync(join(directory,metadata.filename),['/S','/D='+installation],{windowsHide:true,timeout:180000,stdio:'inherit'});
   const name=readdirSync(installation).find(name=>name.endsWith('.exe')&&!/uninstall|node/i.test(name));
   if(!name) throw new Error('Installed desktop executable not found');
   executable=join(installation,name);
  } else {
   execFileSync('sudo',['apt-get','install','-y',join(directory,metadata.filename)],{stdio:'inherit',timeout:180000});
   executable='/usr/bin/swttch-desktop';
  }
  child=spawn(executable,[],{env:{...process.env,SWTTCH_DESKTOP_HOME:join(home,'data'),XDG_CONFIG_HOME:join(home,'plugin'),SWTTCH_PLUGIN_AUTO_UPDATE:'0',SWTTCH_BACKEND_PORT:'0'},stdio:['ignore','pipe','pipe'],detached:process.platform==='linux'});
  let output='',error='';child.stderr.on('data',data=>{error+=data;});
  const base=await new Promise((resolveBase,reject)=>{
   const timer=setTimeout(()=>reject(new Error('Installed native startup timeout: '+error)),30000);
   child.on('error',reject);child.on('exit',code=>{clearTimeout(timer);reject(new Error('Installed native app exited '+code+': '+error));});
   child.stdout.on('data',data=>{output+=data;const match=/DESKTOP_PORT:(\d+)/.exec(output);if(match){clearTimeout(timer);resolveBase('http://127.0.0.1:'+match[1]);}});
  });
  const page=await fetch(base+'/');if(page.status!==200||!(await page.text()).includes('<html')) throw new Error('Installed app did not serve its renderer');
  const boot=await fetch(base+'/desktop-api/sessions',{method:'POST',headers:{'x-swttch-client':'desktop','content-type':'application/json'},body:'{}'});
  if(boot.status!==201) throw new Error('Installed app bootstrap failed: '+boot.status+' '+await boot.text());
  await new Promise(resolve=>setTimeout(resolve,3000));
  if(child.exitCode!==null) throw new Error('Installed native window exited during startup: '+error);
  console.log('Installed native app stayed running and served its packaged renderer and bootstrap API');
 } finally {
  if(child&&child.exitCode===null){const ended=once(child,'exit');if(process.platform==='win32') execFileSync(join(process.env.SystemRoot,'System32/taskkill.exe'),['/PID',String(child.pid),'/T','/F'],{stdio:'ignore',windowsHide:true});else process.kill(-child.pid,'SIGKILL');await ended;}
  rmSync(home,{recursive:true,force:true,maxRetries:20,retryDelay:100});
 }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
