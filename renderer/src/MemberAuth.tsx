import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { desktopApi, type MemberAccounts, type MemberLoginRequest } from './api';
import { queryClient } from './query-client';
import { t, i18n, useShellTranslation } from './i18n';
import { settingsStore, useSettingsStore } from './settings/store';
import { interfaceLocale, interfaceDirection } from '../../src/interface-languages.mjs';
import appIcon from '../../assets/app-icon.png';
import googleIcon from '../../assets/auth/google-g.png';
import githubIcon from '../../assets/auth/github-white.svg';
import desertBackground from '../../assets/auth/backgrounds/desert.jpg';
import forestBackground from '../../assets/auth/backgrounds/forest.jpg';
import starsBackground from '../../assets/auth/backgrounds/stars.jpg';

const backgrounds = [
  { src: desertBackground, author: 'Pete Alexopoulos', url: 'https://unsplash.com/photos/a-red-sand-dune-4W5hKx7v7MM' },
  { src: forestBackground, author: 'Dave Hoefler', url: 'https://unsplash.com/photos/forest-covered-with-fogs-rcE3_D-u2NE' },
  { src: starsBackground, author: 'Nathan Anderson', url: 'https://unsplash.com/photos/night-sky-full-of-stars-OQKQzw4o8cU' },
];
const background = backgrounds[Math.floor(Math.random() * backgrounds.length)];

const key = ['desktop', 'member-accounts'] as const;
const MemberContext = createContext({ data: undefined as MemberAccounts | undefined, addAccount: () => {}, select: (_id: string) => {}, logout: (_id: string) => {}, busy: false, error: '' });
export const useMemberAuth = () => useContext(MemberContext);
export function MemberAuth({ children }: { children: ReactNode }) {
  useShellTranslation();
  const general = useSettingsStore(state => state.values.general);
  const [settingsReady, setSettingsReady] = useState(false);
  const [minimumElapsed, setMinimumElapsed] = useState(false);
  const [splashVisible, setSplashVisible] = useState(true);
  const splashLogo = useRef<HTMLDivElement>(null);
  const entry = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(!document.hidden);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  useEffect(() => {
    let mounted = true;
    void settingsStore.getState().load().catch(() => {}).finally(() => { if (mounted) setSettingsReady(true); });
    const timer = window.setTimeout(() => setMinimumElapsed(true), 2000);
    return () => { mounted = false; window.clearTimeout(timer); };
  }, []);
  useEffect(() => { void i18n.changeLanguage(interfaceLocale(general.language)); document.documentElement.lang = interfaceLocale(general.language); document.documentElement.dir = interfaceDirection(general.language, general.direction); }, [general.language, general.direction]);
  const query = useQuery({ queryKey: key, queryFn: desktopApi.memberAccounts, refetchInterval: 15000 });
  const revealing = minimumElapsed && settingsReady && !query.isPending;
  useLayoutEffect(() => {
    if (!revealing || !splashVisible) return;
    const logo = splashLogo.current;
    const target = entry.current?.querySelector<HTMLImageElement>('.member-auth-brand img');
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let animation: Animation | undefined;
    if (logo && target && logo.animate && !reduceMotion) {
      const from = logo.getBoundingClientRect(), to = target.getBoundingClientRect();
      if (from.width && to.width) {
        const scale = to.width / from.width;
        const x = to.left + to.width / 2 - from.left - from.width / 2;
        const y = to.top + to.height / 2 - from.top - from.height / 2;
        animation = logo.animate([
          { transform: 'translate(0, 0) scale(1)', borderRadius: '24px' },
          { transform: `translate(${x}px, ${y}px) scale(${scale})`, borderRadius: `${parseFloat(window.getComputedStyle(target).borderRadius) / scale}px` },
        ], { duration: 720, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'forwards' });
        animation.onfinish = () => setSplashVisible(false);
      }
    }
    if (logo && !target && logo.animate && !reduceMotion) {
      animation = logo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, fill: 'forwards' });
      animation.onfinish = () => setSplashVisible(false);
    }
    const timer = window.setTimeout(() => setSplashVisible(false), reduceMotion ? 160 : animation ? 5000 : 760);
    return () => { window.clearTimeout(timer); animation?.cancel(); };
  }, [revealing, splashVisible]);
  const [adding, setAdding] = useState(false);
  const everSignedIn = useRef(false);
  if (query.data?.activeAccountId) everSignedIn.current = true;
  const action = useMutation({ mutationFn: ({ id, logout }: { id: string; logout: boolean }) => logout ? desktopApi.logoutMemberAccount(id) : desktopApi.selectMemberAccount(id), onSuccess: data => queryClient.setQueryData(key, data) });
  const active = Boolean(query.data?.activeAccountId);
  return <MemberContext.Provider value={{ data: query.data, addAccount: () => setAdding(true), select: id => action.mutate({ id, logout: false }), logout: id => action.mutate({ id, logout: true }), busy: action.isPending, error: action.error?.message || '' }}>
    {splashVisible && <main data-splash className={`member-splash ${revealing ? 'member-splash-exit' : ''}`} role="status" aria-label={t('Checking your Swttch account…')}>
      <div ref={splashLogo} className="member-splash-logo" aria-hidden="true"><img src={appIcon} alt="" width={96} height={96} /><span className="member-splash-light" style={{ animationPlayState: visible ? 'running' : 'paused' }} /></div>
    </main>}
    <div ref={entry} className={revealing ? `member-entry h-full ${splashVisible ? 'member-entry-arriving' : ''}` : 'hidden'} inert={!revealing} aria-hidden={!revealing}>
    {revealing && everSignedIn.current && <div className="h-full" hidden={!active} inert={adding || !active}>{children}</div>}
    {revealing && (query.isPending ? <main className="grid h-dvh place-items-center bg-canvas text-muted" role="status">{t('Checking your Swttch account…')}</main> : query.isError ? <main className="grid h-dvh place-items-center bg-canvas text-foreground"><div><p role="alert">{query.error.message}</p><button type="button" className="mt-4 rounded-lg bg-selected px-4 py-2" onClick={() => void query.refetch()}>{t('Try again')}</button></div></main> : (!active || adding) && <div className={active ? 'fixed inset-0 z-[100] overflow-y-auto bg-canvas' : 'h-dvh overflow-y-auto bg-canvas'}><MemberSignIn canCancel={active} onClose={() => setAdding(false)} /></div>)}
    </div>
  </MemberContext.Provider>;
}
enum EmailMode { SignIn, SignUp, Verify, Reset }
function MemberSignIn({ canCancel, onClose }: { canCancel: boolean; onClose: () => void }) {
  const [mode, setMode] = useState(EmailMode.SignIn);
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [name, setName] = useState(''), [otp, setOtp] = useState(''), [confirmation, setConfirmation] = useState(''), [notice, setNotice] = useState('');
  const emailAuth = useMutation({
    mutationFn: desktopApi.memberEmailAuth,
    onSuccess: data => {
      if (data.activeAccountId) {
        queryClient.setQueryData(key, data);
        if (data.licenseLink?.linked) toast.success(t('Your Allround license from the JetBrains plugin is now linked to your Swttch account.'), { duration: 6000 });
        setPassword(''); setConfirmation(''); onClose();
      } else if (data.verifyEmail) setMode(EmailMode.Verify);
      else if (data.verified) { setOtp(''); if (password) emailAuth.mutate({ action: 'sign-in', email, password }); else changeMode(EmailMode.SignIn); }
      else if (data.sent) setNotice(t(mode === EmailMode.Reset ? 'Check your email for a password reset link.' : 'A new verification code has been sent.'));
    },
  });
  function changeMode(next: EmailMode) { setMode(next); setPassword(''); setConfirmation(''); setOtp(''); setNotice(''); emailAuth.reset(); }
  const [pending, setPending] = useState<MemberLoginRequest>();
  const config = useQuery({ queryKey: ['desktop', 'member-auth-config'], queryFn: desktopApi.memberAuthConfig });
  const start = useMutation({ mutationFn: desktopApi.beginMemberLogin, onSuccess: request => { setPending(request); window.open(request.url, '_blank', 'noopener,noreferrer'); } });
  const poll = useQuery({ queryKey: ['desktop', 'member-login', pending?.id], queryFn: () => desktopApi.pollMemberLogin(pending!.id), enabled: Boolean(pending), refetchInterval: Math.max(1000, (pending?.interval || 5) * 1000), retry: false });
  useEffect(() => {
    if (!poll.data || poll.data.pending || !poll.data.activeAccountId) return;
    queryClient.setQueryData(key, poll.data);
    if (poll.data.licenseLink?.linked) toast.success(t('Your Allround license from the JetBrains plugin is now linked to your Swttch account.'), { duration: 6000 });
    setPending(undefined); onClose();
  }, [poll.data]);
  const requestRef = useRef(pending); requestRef.current = pending;
  useEffect(() => () => { if (requestRef.current) void desktopApi.cancelMemberLogin(requestRef.current.id); }, []);
  const available = config.data?.ready && Object.values(config.data.providers).some(Boolean);
  async function cancel() { if (pending) await desktopApi.cancelMemberLogin(pending.id); setPending(undefined); }
  return <main className="member-auth-layout text-foreground">
    <div className="member-auth-form-column">
      <div className="member-auth-brand"><img src={appIcon} alt="" width={36} height={36} /><span>Swttch</span></div>
      <section className="member-auth-form">
      <h1 className="text-[1.75rem] leading-snug font-semibold tracking-tight">{t(mode === EmailMode.SignUp ? 'Create your Swttch account' : mode === EmailMode.Verify ? 'Verify your email' : mode === EmailMode.Reset ? 'Reset your password' : 'Sign in to Swttch')}</h1>
      {pending ? <div className="mt-9 space-y-4">
        <p role="status">{t('Complete sign-in in your browser.')}</p><p className="text-2xl font-semibold tracking-widest">{pending.userCode}</p>
        <p className="text-sm text-muted">{t('Check that this code matches the one in your browser.')}</p>
        {!poll.isError && <a className="block rounded-lg bg-foreground px-4 py-3 text-center font-medium text-canvas" href={pending.url} target="_blank" rel="noreferrer">{t('Open browser again')}</a>}
        <button type="button" className="rounded-lg bg-selected px-4 py-2" onClick={() => void cancel()}>{t(poll.isError ? 'Try again' : 'Cancel sign-in')}</button>
      </div> : <div className="mt-8 space-y-5 text-start">
        {(mode === EmailMode.SignIn || mode === EmailMode.SignUp) && <div className="space-y-3">
          <button type="button" className="member-social-button member-social-google" disabled={!config.data?.ready || !config.data.providers.google || start.isPending || emailAuth.isPending} onClick={() => start.mutate('google')}>
            <img src={googleIcon} alt="" width={20} height={20} /><span>{t('Continue with Google')}</span>
          </button>
          <button type="button" className="member-social-button member-social-github" disabled={!config.data?.ready || !config.data.providers.github || start.isPending || emailAuth.isPending} onClick={() => start.mutate('github')}>
            <img src={githubIcon} alt="" width={20} height={20} /><span>{t('Continue with GitHub')}</span>
          </button>
          <div className="member-auth-divider"><span>{t('or')}</span></div>
        </div>}
        <form className="space-y-4" onSubmit={event => { event.preventDefault(); setNotice(''); if (mode === EmailMode.SignUp && password !== confirmation) { setNotice(t('The passwords do not match.')); return; } emailAuth.mutate({ action: mode === EmailMode.SignUp ? 'sign-up' : mode === EmailMode.Verify ? 'verify' : mode === EmailMode.Reset ? 'reset' : 'sign-in', email, password, name, otp }); }}>
          <fieldset disabled={!config.data?.providers.email || emailAuth.isPending || start.isPending} className="space-y-4 disabled:opacity-50">
          {mode === EmailMode.SignUp && <label className="block text-sm">{t('Name')}<input className="member-auth-input" required autoComplete="name" maxLength={100} value={name} onChange={e => setName(e.target.value)} /></label>}
          <label className="block text-sm">{t('Email address')}<input className="member-auth-input" type="email" required autoComplete="username" maxLength={254} readOnly={mode === EmailMode.Verify} value={email} onChange={e => setEmail(e.target.value)} /></label>
          {(mode === EmailMode.SignIn || mode === EmailMode.SignUp) && <label className="block text-sm">{t('Password')}<input className="member-auth-input" type="password" required minLength={8} maxLength={128} autoComplete={mode === EmailMode.SignUp ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} /></label>}
          {mode === EmailMode.SignUp && <label className="block text-sm">{t('Confirm password')}<input className="member-auth-input" type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={confirmation} onChange={e => setConfirmation(e.target.value)} /></label>}
          {mode === EmailMode.Verify && <><p className="text-sm text-muted">{t('Enter the verification code sent to your email.')}</p><label className="block text-sm">{t('6-digit code')}<input className="member-auth-input" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" value={otp} onChange={e => setOtp(e.target.value)} /></label></>}
          <button className="min-h-12 w-full rounded-lg bg-foreground px-5 py-3 font-medium text-canvas hover:opacity-90" disabled={!available}>{t(emailAuth.isPending ? 'Please wait…' : mode === EmailMode.SignUp ? 'Create an account' : mode === EmailMode.Verify ? 'Verify email' : mode === EmailMode.Reset ? 'Send reset link' : 'Sign in')}</button>
          </fieldset>
        </form>
        {mode === EmailMode.SignIn ? <div className="flex justify-between gap-4 text-sm text-muted"><button disabled={emailAuth.isPending || start.isPending} onClick={() => changeMode(EmailMode.SignUp)}>{t('Create an account')}</button><button disabled={emailAuth.isPending || start.isPending} onClick={() => changeMode(EmailMode.Reset)}>{t('Forgot password?')}</button></div> : <div className="flex justify-between gap-4 text-sm text-muted"><button disabled={emailAuth.isPending || start.isPending} onClick={() => changeMode(EmailMode.SignIn)}>{t('Back to sign-in')}</button>{mode === EmailMode.Verify && <button disabled={emailAuth.isPending} onClick={() => emailAuth.mutate({ action: 'resend', email })}>{t('Resend verification code')}</button>}</div>}
        <p className="text-center text-xs text-muted"><a href="https://just-swttch.com/en/desktop/terms" target="_blank" rel="noreferrer" className="underline underline-offset-4">{t('Terms of service')}</a><span aria-hidden="true"> · </span><a href="https://just-swttch.com/en/desktop/privacy" target="_blank" rel="noreferrer" className="underline underline-offset-4">{t('Privacy policy')}</a></p>
        {notice && <p role="status" className="text-sm text-muted">{notice}</p>}
        {emailAuth.error && <p role="alert" className="text-sm text-red-300">{emailAuth.error.message}</p>}
      </div>}
      {(start.error || poll.error || config.error) && <p className="mt-4 text-sm text-red-300" role="alert">{(start.error || poll.error || config.error)?.message}</p>}
      {config.data && !available && <p className="mt-4 text-sm leading-6 text-muted" role="status">{t('Sign-in is being configured. Please try again later.')}</p>}
      {canCancel && <button type="button" className="mt-6 text-sm text-muted underline underline-offset-4" onClick={() => { void cancel(); onClose(); }}>{t('Back to your workspace')}</button>}
      </section>
    </div>
    <aside className="member-auth-background">
      <img data-auth-background src={background.src} alt="" />
      <a className="member-auth-photo-credit" href={background.url} target="_blank" rel="noreferrer">{background.author} / Unsplash</a>
    </aside>
  </main>;
}
