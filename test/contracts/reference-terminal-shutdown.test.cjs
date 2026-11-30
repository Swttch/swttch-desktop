const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createTerminalManager}=require('../../src/terminal-manager.cjs');
test('reference terminal shutdown waits until an owned shell has exited before releasing its project',async()=>{
 let ended=false, onExit;
 const manager=createTerminalManager({spawn:()=>({pid:123,onData(){},onExit(callback){onExit=callback;},write(){setTimeout(()=>{ended=true;onExit({exitCode:0});},10);},kill(){setTimeout(()=>{ended=true;onExit({exitCode:0});},10);}})});
 manager.create('owner',{id:1,path:process.cwd()});
 await manager.stop();
 assert.equal(ended,true,'shutdown must await the shell exit event');
});
