import {useChatSetting} from '../store';
import {ChatSettingControl} from '../ChatSettingControl';
export function ChatPageSizeSettingItem(){const field=useChatSetting('chatPageSize');return <ChatSettingControl field={field}/>;}
