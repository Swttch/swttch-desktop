import { PermissionsSection } from './PermissionsSection';
import { GeneralSection } from './GeneralSection';
import { DateTimeSection } from './DateTimeSection';
import {useChatSettings} from '../ChatSetting/store';
export function GeneralSetting() { useChatSettings(true); return <><PermissionsSection /><GeneralSection /><DateTimeSection /></>; }
