// Every excluded or already integrated key needs a concrete host/storage reason.
export const chatSettingsCoverage = Object.freeze({
 uiLanguage:'Desktop General: import-once interface language and explicit propagation',
 uiDirection:'Desktop General: import-once direction and explicit propagation',
 nodePath:'IDE bootstrap selects its Node executable; Desktop launches its own Node host',
 hostMode:'JetBrains editor-tab/tool-window placement has no Desktop counterpart',
 openSettingsAs:'Desktop owns settings navigation; the embedded chat header is hidden',
 useCtrlEnterToSend:'Legacy value read by the shared composer shortcut resolver',
 focusInputOnEditorContext:'JetBrains editor-context integration',
 attachEditorContext:'JetBrains editor-context integration',
 diffSurface:'Without an IDE bridge the existing backend resolves to its built-in viewer',
 dockLayout:'Desktop replaces the original chat header with its own tab strip',
 env:'CLAUDE_CONFIG_DIR already uses the existing scoped Claude Code bootstrap API',
 language:'Legacy migration-only key; native language is in Claude Code model settings',
 respectGitignoreForContext:'Legacy migration-only key; native respectGitignore is already in Claude Code settings',
 ultracode:'Legacy migration-only key; provider-native configuration remains provider owned',
 showDiffInIde:'Legacy migration-only key; the backend resolves the viewer from current host capabilities',
});
