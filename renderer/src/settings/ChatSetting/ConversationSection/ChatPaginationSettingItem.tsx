import {useChatSetting} from '../store';
import {ChatSettingControl} from '../ChatSettingControl';
export function ChatPaginationSettingItem() { const field=useChatSetting('chatPagination'); return <ChatSettingControl field={field} />; }
