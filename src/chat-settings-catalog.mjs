export const chatSettingsCatalog = Object.freeze([
  {
    "key": "chatPagination",
    "section": "conversation",
    "copy": "general.chatPagination",
    "kind": "switch",
    "default": true
  },
  {
    "key": "hideToolCalls",
    "section": "conversation",
    "copy": "appearance.hideToolCalls",
    "kind": "switch",
    "default": false
  },
  {
    "key": "includeNestedSessions",
    "section": "conversation",
    "copy": "audit.includeNested",
    "kind": "switch",
    "default": false
  },
  {
    "key": "generateSessionTitles",
    "section": "conversation",
    "copy": "general.generateSessionTitles",
    "kind": "switch",
    "default": true
  },
  {
    "key": "sessionTitleFromLastPrompt",
    "section": "conversation",
    "copy": "general.sessionTitleFromLastPrompt",
    "kind": "switch",
    "default": true
  },
  {
    "key": "autoResumeOnLimit",
    "deferredPaid": true,
    "section": "conversation",
    "copy": "general.autoResumeOnLimit",
    "kind": "switch",
    "default": false
  },
  {
    "key": "allowAllCommandsByDefault",
    "deferredPaid": true,
    "section": "conversation",
    "copy": "permissions.allowAllCommands",
    "kind": "switch",
    "default": false
  },
  {
    "key": "syncModelToDefault",
    "section": "conversation",
    "copy": "cli.model.syncToDefault",
    "kind": "switch",
    "default": true
  },
  {
    "key": "contextBadgeDisplay",
    "section": "composer",
    "copy": "general.composer.contextBadge",
    "kind": "select",
    "default": "percent",
    "options": [
      [
        "percent",
        "general.composer.contextBadge.percent"
      ],
      [
        "tokens",
        "general.composer.contextBadge.tokens"
      ],
      [
        "none",
        "general.composer.contextBadge.none"
      ]
    ]
  },
  {
    "key": "composerSendShortcut",
    "section": "composer",
    "copy": "general.composer.send",
    "kind": "select",
    "default": null,
    "options": [
      [
        "enter",
        "general.composer.send.enter"
      ],
      [
        "modEnter",
        "general.composer.send.modEnter"
      ],
      [
        "custom",
        "general.composer.custom"
      ]
    ]
  },
  {
    "key": "composerSendShortcutCustom",
    "section": "composer",
    "copy": "general.composer.send",
    "kind": "shortcut",
    "default": ""
  },
  {
    "key": "composerNewlineShortcut",
    "section": "composer",
    "copy": "general.composer.newline",
    "kind": "select",
    "default": null,
    "options": [
      [
        "shiftEnter",
        "general.composer.newline.shiftEnter"
      ],
      [
        "enter",
        "general.composer.newline.enter"
      ],
      [
        "custom",
        "general.composer.custom"
      ]
    ]
  },
  {
    "key": "composerNewlineShortcutCustom",
    "section": "composer",
    "copy": "general.composer.newline",
    "kind": "shortcut",
    "default": ""
  },
  {
    "key": "composerFollowUpBehavior",
    "section": "composer",
    "copy": "general.composer.followUp",
    "kind": "select",
    "default": "steer",
    "options": [
      [
        "steer",
        "general.composer.followUp.steer"
      ],
      [
        "queue",
        "general.composer.followUp.queue"
      ]
    ]
  },
  {
    "key": "theme",
    "section": "appearance",
    "copy": "appearance.theme.colorTheme",
    "kind": "select",
    "default": "system",
    "options": [
      [
        "system",
        "appearance.theme.colorTheme.systemOs"
      ],
      [
        "light",
        "appearance.theme.colorTheme.light"
      ],
      [
        "dark",
        "appearance.theme.colorTheme.dark"
      ]
    ]
  },
  {
    "key": "fontSize",
    "section": "appearance",
    "copy": "appearance.theme.fontSize",
    "kind": "number",
    "default": 13,
    "min": 8,
    "max": 32,
    "step": 1
  },
  {
    "key": "zoomLevel",
    "section": "appearance",
    "copy": "audit.zoom",
    "kind": "number",
    "default": 1,
    "min": 0.5,
    "max": 3,
    "step": 0.1
  },
  {
    "key": "lineHeight",
    "section": "appearance",
    "copy": "appearance.theme.lineSpacing",
    "kind": "number",
    "default": 1.6,
    "min": 0.5,
    "max": 10,
    "step": 0.1
  },
  {
    "key": "softWrap",
    "section": "appearance",
    "copy": "appearance.softWrap",
    "kind": "switch",
    "default": false
  },
  {
    "key": "autoScrollThreshold",
    "section": "appearance",
    "copy": "appearance.scrolling.autoScrollThreshold",
    "kind": "number",
    "default": 80,
    "min": 1,
    "step": 1
  },
  {
    "key": "autoOpenDiffOnPermission",
    "section": "diff",
    "copy": "diffView.autoOpen",
    "kind": "switch",
    "default": true
  },
  {
    "key": "browserDiffPresentation",
    "section": "diff",
    "copy": "diffView.presentation",
    "kind": "select",
    "default": "new-tab",
    "options": [
      [
        "new-tab",
        "diffView.presentation.newTab"
      ],
      [
        "overlay",
        "diffView.presentation.overlay"
      ]
    ]
  },
  {
    "key": "notificationBanner",
    "section": "notifications",
    "copy": "general.notifications.banner",
    "kind": "switch",
    "default": true
  },
  {
    "key": "notificationSound",
    "section": "notifications",
    "copy": "general.notifications.sound",
    "kind": "sound",
    "default": null
  },
  {
    "key": "notificationSoundVolume",
    "section": "notifications",
    "copy": "general.notifications.volume",
    "kind": "number",
    "default": 5,
    "min": 1,
    "max": 10,
    "step": 1
  },
  {
    "key": "voice.speechLanguage",
    "section": "voice",
    "copy": "general.voice.speechLanguage",
    "kind": "text",
    "default": ""
  },
  {
    "key": "voice.shortcut",
    "section": "voice",
    "copy": "general.voice.shortcut",
    "kind": "shortcut",
    "default": "Alt+D"
  },
  {
    "key": "voice.silenceTimeout",
    "section": "voice",
    "copy": "general.voice.silenceTimeout",
    "kind": "number",
    "default": 15,
    "min": 1,
    "max": 15,
    "step": 1
  },
  {
    "key": "cliPath",
    "section": "runtime",
    "copy": "cli.path",
    "kind": "text",
    "default": null
  },
  {
    "key": "terminalApp",
    "section": "runtime",
    "copy": "cli.terminal.app",
    "kind": "terminal",
    "default": null
  },
  {
    "key": "openFilesWith",
    "section": "runtime",
    "copy": "cli.openFilesWith",
    "kind": "editor",
    "default": null
  },
  {
    "key": "openFilesWithCustom.path",
    "section": "runtime",
    "copy": "audit.editorPath",
    "kind": "text",
    "default": ""
  },
  {
    "key": "openFilesWithCustom.arguments",
    "section": "runtime",
    "copy": "audit.editorArguments",
    "kind": "text",
    "default": "%TARGET_PATH%"
  },
  {
    "key": "debugMode",
    "section": "advanced",
    "copy": "advanced.debugging.debugMode",
    "kind": "switch",
    "default": false
  },
  {
    "key": "logLevel",
    "section": "advanced",
    "copy": "advanced.debugging.logLevel",
    "kind": "select",
    "default": "info",
    "options": [
      [
        "debug",
        "advanced.debugging.logLevel.debug"
      ],
      [
        "info",
        "advanced.debugging.logLevel.info"
      ],
      [
        "warn",
        "advanced.debugging.logLevel.warning"
      ],
      [
        "error",
        "advanced.debugging.logLevel.error"
      ]
    ]
  }
]);
