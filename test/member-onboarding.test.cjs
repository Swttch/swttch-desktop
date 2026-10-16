const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join, dirname } = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const React = require('react');
const { QueryClient, QueryClientProvider } = require('@tanstack/react-query');
const { JSDOM } = require(require.resolve('jsdom', { paths: [join(__dirname, '../../../webview')] }));

async function fixture(t, legacyInstallation, licenseLink) {
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost', pretendToBeVisual: true });
  const names = ['window', 'document', 'navigator', 'HTMLElement', 'Node'];
  const saved = new Map(names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));
  for (const name of names) Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: dom.window[name] });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } });
  const empty = { activeAccountId: null, accounts: [], legacyInstallation };
  const signedIn = { activeAccountId: 'member-a', accounts: [{ id: 'member-a', email: 'a@example.test' }], legacyInstallation };
  let finish, opened = [], notices = [];
  const poll = new Promise(resolve => { finish = () => resolve({ ...signedIn, licenseLink }); });
  const api = {
    memberAccounts: async () => empty,
    memberAuthConfig: async () => ({ ready: true, providers: { google: true } }),
    beginMemberLogin: async () => ({ id: 'request-a', userCode: 'ABCD1234', url: 'https://just-swttch.com/login?user_code=ABCD1234', interval: 1 }),
    pollMemberLogin: () => poll,
    cancelMemberLogin: async () => {},
  };
  dom.window.open = url => { opened.push(url); };
  const filename = join(__dirname, '../renderer/src/MemberAuth.tsx');
  const loaded = new Module(filename, module);
  loaded.filename = filename; loaded.paths = Module._nodeModulePaths(dirname(filename));
  const originalRequire = loaded.require.bind(loaded);
  const general = { language: 'korean', direction: 'auto' };
  const state = { values: { general }, load: async () => {} };
  loaded.require = name => {
    if (name.endsWith('/app-icon.png')) return { default: 'app-icon.png' };
    if (name === './api') return { desktopApi: api };
    if (name === './query-client') return { queryClient };
    if (name === './settings/store') return { settingsStore: { getState: () => state }, useSettingsStore: selector => selector(state) };
    if (name === './i18n') return require('./i18n-fixture.cjs');
    if (name === 'react-hot-toast') return { __esModule: true, default: { success: message => notices.push(message) } };
    return originalRequire(name);
  };
  loaded._compile(ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
  const { createRoot } = require('react-dom/client');
  const root = createRoot(document.getElementById('root'));
  const flush = () => React.act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); });
  t.after(async () => {
    await React.act(() => root.unmount()); queryClient.clear(); dom.window.close(); delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    for (const [name, descriptor] of saved) { if (descriptor) Object.defineProperty(globalThis, name, descriptor); else delete globalThis[name]; }
  });
  await React.act(async () => { root.render(React.createElement(QueryClientProvider, { client: queryClient }, React.createElement(loaded.exports.MemberAuth, null, React.createElement('div', { 'data-workspace': true }, 'Workspace')))); });
  await flush();
  return { dom, flush, opened, notices, finish, begin: async () => { const button = [...document.querySelectorAll('button')].find(button => button.textContent === '로그인 또는 계정 만들기'); assert.ok(button && !button.disabled); await React.act(async () => button.click()); await flush(); } };
}

for (const legacy of [false, true]) test(`start and browser-wait screens focus on a new Swttch user (legacy installation: ${legacy})`, async t => {
  const f = await fixture(t, legacy, null);
  assert.equal(document.querySelector('h1').textContent, 'Swttch에 오신 것을 환영합니다');
  assert.doesNotMatch(document.body.textContent, /JetBrains|제트브레인|플러그인|라이선스|Allround|올라운더/);
  assert.doesNotMatch(document.body.textContent, /무료 플랜|에이전트 계정/);
  await f.begin();
  assert.equal(f.opened.length, 1);
  assert.match(document.body.textContent, /ABCD1234/);
  assert.doesNotMatch(document.body.textContent, /JetBrains|제트브레인|플러그인|라이선스|Allround|올라운더/);
  assert.deepEqual(f.notices, []);
});

for (const linked of [true, false]) test(`legacy license result is announced only after successful linking (${linked})`, async t => {
  const f = await fixture(t, true, linked ? { linked: true } : { error: 'verification-unavailable' });
  await f.begin();
  assert.deepEqual(f.notices, []);
  await React.act(async () => f.finish()); await f.flush();
  assert.ok(document.querySelector('[data-workspace]'));
  assert.equal(f.notices.length, linked ? 1 : 0);
  if (linked) assert.match(f.notices[0], /JetBrains.*올라운더.*연결/);
});
