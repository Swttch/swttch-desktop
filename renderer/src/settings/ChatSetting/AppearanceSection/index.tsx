import {ThemeSettingItem} from './ThemeSettingItem';
import {FontSizeSettingItem} from './FontSizeSettingItem';
import {ZoomLevelSettingItem} from './ZoomLevelSettingItem';
import {LineHeightSettingItem} from './LineHeightSettingItem';
import {SoftWrapSettingItem} from './SoftWrapSettingItem';
import {AutoScrollThresholdSettingItem} from './AutoScrollThresholdSettingItem';
import {SettingsSection} from '../../../SettingsControls';
import {useChatCopy} from '../copy';
export function AppearanceSection() {const t=useChatCopy(); return <SettingsSection title={t('nav.appearance')}><ThemeSettingItem /><FontSizeSettingItem /><ZoomLevelSettingItem /><LineHeightSettingItem /><SoftWrapSettingItem /><AutoScrollThresholdSettingItem /></SettingsSection>;}
