import {conflictingBinding} from './chat-shortcuts.mjs';
import {chatSettingsCatalog} from './chat-settings-catalog.mjs';

// Transport and host-owned nested edits only; validation and persistence belong to CCG.
export function createChatSettings(request, {onRead = () => {}} = {}) {
  let pending = Promise.resolve();
  const read = async () => {
    const result = await request('GET_SETTINGS', {scope:'global'});
    if (result?.status !== 'ok' || !result.settings) throw new Error(result?.error || 'Could not read chat settings.');
    onRead(result.settings);
    return result;
  };
  const save = body => {
    const spec = chatSettingsCatalog.find(item => item.key === body?.key);
    if (!spec || !Object.hasOwn(body, 'value')) return Promise.reject(Object.assign(new Error('Invalid chat setting.'), {status:400}));
    if (spec.deferredPaid) return Promise.reject(Object.assign(new Error('This preference is currently read-only in Desktop.'), {status:409}));
    const run = async () => {
      const [key, entry] = spec.key.split('.');
      let value = body.value;
      if (entry) {
        const original = (await read()).settings[key];
        value = {...(key === 'openFilesWithCustom' ? {path:'',arguments:'%TARGET_PATH%'} : {}), ...(original && typeof original === 'object' && !Array.isArray(original) ? original : {}), [entry]:key === 'openFilesWithCustom' ? value ?? '' : value};
      }
      if (key.startsWith('composer')) {
        const current = (await read()).settings;
        if (conflictingBinding({...current,[key]:value})) throw Object.assign(new Error('The send and newline shortcuts must be different.'),{status:400});
      }
      const saved = await request('SAVE_SETTINGS', {key,value,scope:'global'});
      if (saved?.status !== 'ok') throw new Error(saved?.error || 'Could not save chat settings.');
      return read();
    };
    const result = pending.then(run);
    pending = result.then(()=>{},()=>{});
    return result;
  };
  return {read,save};
}
