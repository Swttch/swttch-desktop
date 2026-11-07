import {useEffect,useRef,useState} from 'react';
import {useMutation,useQuery} from '@tanstack/react-query';
import {SettingsRow,SettingsSelect,SettingsSwitch} from '../../SettingsControls';
import {useSettingsCopy} from '../../i18n';
import {desktopApi} from '../../api';
import {formatShortcut} from '../../../../src/chat-shortcuts.mjs';
import type {SettingValue} from '../../../../src/provider-settings.mjs';
import {useChatCopy} from './copy';
import {useChatSettings,type useChatSetting} from './store';

type Field=ReturnType<typeof useChatSetting>;
export function ChatSettingControl({field}:{field:Field}){
 const t=useChatCopy();const copy=useSettingsCopy();
 const [localError,setLocalError]=useState('');
 const data=useChatSettings();
 const catalogKind=field.kind==='sound'?'sounds':field.kind==='terminal'?'terminals':'editors';
 const usesCatalog=['sound','terminal','editor'].includes(field.kind);
 const catalog=useQuery({queryKey:['chat-catalog',catalogKind],queryFn:()=>desktopApi.chatCatalog(catalogKind),enabled:usesCatalog,staleTime:300000});
 const preview=useMutation({mutationFn:(id:string)=>desktopApi.previewChatSound(id,Number(data.data?.settings.notificationSoundVolume??5))});
 if(field.hidden)return null;
 const title=t(field.copy+'.label')+(field.key.endsWith('Custom')?' · '+t('general.composer.custom'):'');
 const descriptionKey=field.key==='composerFollowUpBehavior'?'general.composer.followUp.descriptionNoShortcut':field.copy+'.description';
 const description=t(descriptionKey)===descriptionKey?undefined:t(descriptionKey);
 const save=async(value:SettingValue)=>{setLocalError('');try{await field.save(value);}catch(error){setLocalError(error instanceof Error?error.message:copy.settingsUnavailable);}};
 let options=(field.options||[]).map(([value,label])=>({value,label:t(label)}));
 if(usesCatalog){
  options=[{value:'',label:field.kind==='sound'?t('general.notifications.sound.off'):t('cli.openFilesWith.systemDefault')}];
  if(field.kind==='sound')options.push(...(catalog.data?.sounds||[]).map(s=>({value:s.id,label:s.label})));
  if(field.kind==='terminal')options.push(...(catalog.data?.terminals||[]).map(s=>({value:s.name,label:s.name})));
  if(field.kind==='editor')options.push(...(catalog.data?.editors||[]).map(s=>({value:s.name,label:s.name})),{value:'$custom',label:t('general.composer.custom')});
 }
 const selected=String(field.value??'');
 if(selected&&!options.some(o=>o.value===selected))options.push({value:selected,label:selected});
 const error=localError||field.error||catalog.error?.message||preview.error?.message;
 return <div data-chat-setting={field.key}>
  <SettingsRow title={title} description={description}>
   <div className="flex max-w-full flex-col items-end gap-2">
    {field.kind==='switch'?<SettingsSwitch label={title} checked={field.value===true} disabled={field.pending||field.deferredPaid} onChange={v=>void save(v)}/>:
     field.kind==='select'||usesCatalog?<><SettingsSelect label={title} value={selected} options={options} disabled={field.pending||(usesCatalog&&!catalog.data)} onChange={v=>{setLocalError('');void field.save(v||null).then(()=>{if(field.kind==='sound'&&v)preview.mutate(v);}).catch(error=>setLocalError(error.message));}}/>{field.kind==='terminal'&&<DraftInput title={title} value={field.value} pending={field.pending} onSave={save}/>}</>:
     field.kind==='shortcut'?<ShortcutRecorder title={title} value={selected} voice={field.key.startsWith('voice.')} pending={field.pending} onSave={save}/>:
     <DraftInput title={title} value={field.value} pending={field.pending} min={field.min} max={field.max} step={field.step} numeric={field.kind==='number'} onSave={save}/>
    }
    {catalog.error&&<button type="button" className="settings-select" onClick={()=>void catalog.refetch()}>{copy.retry}</button>}
   </div>
  </SettingsRow>
  {field.deferredPaid&&<p role="note" className="px-5 pb-4 text-sm text-muted">{t('audit.paidPending')}</p>}
  {error&&<p role="alert" className="px-5 pb-4 text-sm text-red-400">{error}</p>}
 </div>;
}
function DraftInput({title,value,pending,numeric=false,min,max,step,onSave}:{title:string;value:SettingValue;pending:boolean;numeric?:boolean;min?:number;max?:number;step?:number;onSave:(v:SettingValue)=>Promise<void>}){
 const copy=useSettingsCopy();const [draft,setDraft]=useState(String(value??''));const focused=useRef(false);
 useEffect(()=>{if(!focused.current)setDraft(String(value??''));},[value]);
 return <form className="flex max-w-full items-center gap-2" onSubmit={e=>{e.preventDefault();void onSave(numeric?Number(draft):draft||null);}}>
  <input aria-label={title} type={numeric?'number':'text'} required={numeric} min={min} max={max} step={step} value={draft} disabled={pending} onFocus={()=>{focused.current=true;}} onBlur={()=>{focused.current=false;}} onChange={e=>setDraft(e.target.value)} className="settings-select w-52 min-w-0 max-w-full"/>
  <button type="submit" aria-label={`${title}: ${copy.saveSetting}`} disabled={pending||draft===String(value??'')} className="settings-select">{copy.saveSetting}</button>
 </form>;
}
function ShortcutRecorder({title,value,voice,pending,onSave}:{title:string;value:string;voice:boolean;pending:boolean;onSave:(v:SettingValue)=>Promise<void>}){
 const t=useChatCopy();const [recording,setRecording]=useState(false);const [error,setError]=useState('');
 return <><button type="button" aria-label={title} aria-pressed={recording} disabled={pending} className="settings-select" onClick={()=>{setRecording(true);setError('');}} onBlur={()=>setRecording(false)} onKeyDown={e=>{
  if(!recording)return;e.preventDefault();e.stopPropagation();
  if(e.key==='Escape'){setRecording(false);return;}
  if(['Control','Alt','Shift','Meta'].includes(e.key))return;
  if(voice&&!e.ctrlKey&&!e.altKey&&!e.metaKey){setError(t('general.shortcutInput.needsModifier'));return;}
  const shortcut=formatShortcut({ctrl:e.ctrlKey,alt:e.altKey,meta:e.metaKey,shift:e.shiftKey,key:e.key});
  setRecording(false);void onSave(shortcut);
 }}>{recording?t('general.shortcutInput.recording'):value||t('general.shortcutInput.unset')}</button>{error&&<p role="alert" className="text-sm text-red-400">{error}</p>}</>;
}
