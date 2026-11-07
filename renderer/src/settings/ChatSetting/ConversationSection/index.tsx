import {ChatPaginationSettingItem} from './ChatPaginationSettingItem';
import {HideToolCallsSettingItem} from './HideToolCallsSettingItem';
import {IncludeNestedSessionsSettingItem} from './IncludeNestedSessionsSettingItem';
import {GenerateSessionTitlesSettingItem} from './GenerateSessionTitlesSettingItem';
import {SessionTitleFromLastPromptSettingItem} from './SessionTitleFromLastPromptSettingItem';
import {AutoResumeOnLimitSettingItem} from './AutoResumeOnLimitSettingItem';
import {AllowAllCommandsByDefaultSettingItem} from './AllowAllCommandsByDefaultSettingItem';
import {SyncModelToDefaultSettingItem} from './SyncModelToDefaultSettingItem';
import {DesktopSessionsSettingItem} from './DesktopSessionsSettingItem';
import {SettingsSection} from '../../../SettingsControls';
import {useChatCopy} from '../copy';
export function ConversationSection() {const t=useChatCopy(); return <SettingsSection title={t('appearance.chat.sectionTitle')}><ChatPaginationSettingItem /><HideToolCallsSettingItem /><IncludeNestedSessionsSettingItem /><GenerateSessionTitlesSettingItem /><SessionTitleFromLastPromptSettingItem /><AutoResumeOnLimitSettingItem /><AllowAllCommandsByDefaultSettingItem /><SyncModelToDefaultSettingItem /><DesktopSessionsSettingItem/></SettingsSection>;}
