// Eventos IPC para comunicación entre main y renderer
export enum IpcEvents {
  // Terminal events
  TERMINAL_CREATE = 'terminal:create',
  TERMINAL_WRITE = 'terminal:write',
  TERMINAL_RESIZE = 'terminal:resize',
  TERMINAL_KILL = 'terminal:kill',
  TERMINAL_DATA = 'terminal:data',
  TERMINAL_EXIT = 'terminal:exit',

  // History events
  HISTORY_ADD = 'history:add',
  HISTORY_GET = 'history:get',
  HISTORY_SEARCH = 'history:search',
  HISTORY_CLEAR = 'history:clear',

  // Window events
  WINDOW_MINIMIZE = 'window:minimize',
  WINDOW_MAXIMIZE = 'window:maximize',
  WINDOW_CLOSE = 'window:close',
  WINDOW_FOCUS_CHANGED = 'window:focus-changed',

  // App events
  APP_GET_VERSION = 'app:get-version',
  APP_QUIT = 'app:quit',

  // AI Assistant events
  AI_GENERATE_COMMAND = 'ai:generate-command',
  AI_GENERATE_SUGGESTIONS = 'ai:generate-suggestions',
  AI_SET_ENABLED = 'ai:set-enabled',
  AI_GET_ENABLED = 'ai:get-enabled',
}
