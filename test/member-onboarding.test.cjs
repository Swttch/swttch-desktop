const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join, dirname } = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const React = require('react');
const { QueryClient, QueryClientProvider } = require('@tanstack/react-query');
const { JSDOM } = require(require.resolve('jsdom', { paths: [join(__dirname, '../../../webview')] }));

async function fixture(t, legacyInstallation, licenseLink, manualSplash = false, options = {}) {
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost', pretendToBeVisual: true });
  const names = ['window', 'document', 'navigator', 'HTMLElement', 'Node'];
  const saved = new Map(names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));
  for (const name of names) Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: dom.window[name] });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } });
  const empty = { activeAccountId: null, accounts: [], legacyInstallation };
  const signedIn = { activeAccountId: 'member-a', accounts: [{ id: 'member-a', email: 'a@example.test' }], legacyInstallation };
  let finish, opened = [], notices = [], startedProviders = [];
  const poll = new Promise(resolve => { finish = () => resolve({ ...signedIn, licenseLink }); });
  const api = {
    memberAccounts: () => options.accounts || Promise.resolve(options.signedIn ? signedIn : empty),
    memberAuthConfig: async () => ({ ready: true, providers: { google: true, github: true } }),
    beginMemberLogin: async provider => { startedProviders.push(provider); return ({ id: 'request-a', userCode: 'ABCD1234', url: 'https://just-swttch.com/login?user_code=ABCD1234', interval: 1 }); },
    pollMemberLogin: () => poll,
    cancelMemberLogin: async () => {},
  };
  let now = 0, nextTimer = 0; const timers = new Map();
  dom.window.setTimeout = (callback, delay) => { const id = ++nextTimer; timers.set(id, { callback, at: now + delay }); return id; };
  dom.window.clearTimeout = id => timers.delete(id);
  async function advance(ms) { now += ms; await React.act(async () => { for (const [id, timer] of timers) if (timer.at <= now) { timers.delete(id); timer.callback(); } }); await flush(); }
  dom.window.open = url => { opened.push(url); };
  const filename = join(__dirname, '../renderer/src/MemberAuth.tsx');
  const loaded = new Module(filename, module);
  loaded.filename = filename; loaded.paths = Module._nodeModulePaths(dirname(filename));
  const originalRequire = loaded.require.bind(loaded);
  const general = { language: 'korean', direction: 'auto' };
  const state = { values: { general }, load: async () => {} };
  loaded.require = name => {
    if (name.endsWith('.png') || name.endsWith('.svg') || name.endsWith('.jpg')) return { default: name };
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
  if (!manualSplash) { await advance(2000); await advance(800); }
  return { dom, flush, advance, opened, notices, startedProviders, finish, begin: async () => { const button = [...document.querySelectorAll('button')].find(button => button.textContent === 'Google로 계속'); assert.ok(button && !button.disabled); await React.act(async () => button.click()); await flush(); } };
}

for (const legacy of [false, true]) test(`start and browser-wait screens focus on a new Swttch user (legacy installation: ${legacy})`, async t => {
  const f = await fixture(t, legacy, null);
  assert.equal(document.querySelector('h1').textContent, 'Swttch 로그인');
  const legalLinks = [...document.querySelectorAll('a')].map(a => a.href);
  assert.ok(legalLinks.includes('https://just-swttch.com/en/desktop/terms'));
  assert.ok(legalLinks.includes('https://just-swttch.com/en/desktop/privacy'));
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

test('splash holds for two seconds then reveals in-app login without opening a browser', async t => {
 const f = await fixture(t, false, null, true);
 assert.ok(document.querySelector('[data-splash]'));
 assert.equal(document.querySelector('input[type=email]'), null);
 await f.advance(1999); assert.equal(document.querySelector('input[type=email]'), null);
 await f.advance(1); await f.advance(800);
 assert.equal(document.querySelector('[data-splash]'), null);
 assert.ok(document.querySelector('input[type=email]'));
 assert.ok(document.querySelector('input[type=password]'));
 assert.equal(f.opened.length, 0);
});

test('slow account loading holds the splash beyond the minimum', async t => {
 let resolveAccounts;
 const accounts = new Promise(resolve => { resolveAccounts = resolve; });
 const f = await fixture(t, false, null, true, { accounts });
 await f.advance(5000);
 assert.ok(document.querySelector('[data-splash]'));
 assert.equal(document.querySelector('input[type=email]'), null);
 await React.act(async () => resolveAccounts({ activeAccountId: null, accounts: [], legacyInstallation: false }));
 await f.flush(); await f.advance(800);
 assert.equal(document.querySelector('[data-splash]'), null);
 assert.ok(document.querySelector('input[type=email]'));
});
test('a valid saved session goes from splash directly to the workspace', async t => {
 const f = await fixture(t, false, null, true, { signedIn: true });
 assert.equal(document.querySelector('[data-workspace]'), null);
 await f.advance(2000); await f.advance(800);
 assert.ok(document.querySelector('[data-workspace]'));
 assert.equal(document.querySelector('input[type=email]'), null);
 assert.equal(f.opened.length, 0);
});

test('the GitHub button starts GitHub authentication independently of Google', async t => {
 const f = await fixture(t, false, null);
 const button = [...document.querySelectorAll('button')].find(button => button.textContent === 'GitHub로 계속');
 assert.ok(button && !button.disabled);
 await React.act(async () => button.click()); await f.flush();
 assert.deepEqual(f.startedProviders, ['github']);
});

test('the locally bundled background stays unchanged when switching between sign-in and signup', async t => {
 const f = await fixture(t, false, null);
 const background = document.querySelector('[data-auth-background]');
 assert.ok(background, 'a decorative background must replace the product preview');
 const source = background.getAttribute('src');
 assert.doesNotMatch(source, /^https?:/);
 const signup = [...document.querySelectorAll('button')].find(button => button.textContent === '회원가입');
 await React.act(async () => signup.click()); await f.flush();
 assert.equal(document.querySelector('[data-auth-background]').getAttribute('src'), source);
});
