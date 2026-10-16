import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { desktopApi, type MemberAccounts, type MemberLoginRequest } from './api';
import { queryClient } from './query-client';
import { t, i18n, useShellTranslation } from './i18n';
import { settingsStore, useSettingsStore } from './settings/store';
import { interfaceLocale, interfaceDirection } from '../../src/interface-languages.mjs';
import appIcon from '../../assets/app-icon.png';

const key = ['desktop', 'member-accounts'] as const;
const MemberContext = createContext({ data: undefined as MemberAccounts | undefined, addAccount: () => {}, select: (_id: string) => {}, logout: (_id: string) => {}, busy: false, error: '' });
export const useMemberAuth = () => useContext(MemberContext);
export function MemberAuth({ children }: { children: ReactNode }) {
  useShellTranslation();
  const general = useSettingsStore(state => state.values.general);
  useEffect(() => { void settingsStore.getState().load(); }, []);
  useEffect(() => { void i18n.changeLanguage(interfaceLocale(general.language)); document.documentElement.lang = interfaceLocale(general.language); document.documentElement.dir = interfaceDirection(general.language, general.direction); }, [general.language, general.direction]);
  const query = useQuery({ queryKey: key, queryFn: desktopApi.memberAccounts, refetchInterval: 15000 });
  const [adding, setAdding] = useState(false);
  const everSignedIn = useRef(false);
  if (query.data?.activeAccountId) everSignedIn.current = true;
  const action = useMutation({ mutationFn: ({ id, logout }: { id: string; logout: boolean }) => logout ? desktopApi.logoutMemberAccount(id) : desktopApi.selectMemberAccount(id), onSuccess: data => queryClient.setQueryData(key, data) });
  const active = Boolean(query.data?.activeAccountId);
  return <MemberContext.Provider value={{ data: query.data, addAccount: () => setAdding(true), select: id => action.mutate({ id, logout: false }), logout: id => action.mutate({ id, logout: true }), busy: action.isPending, error: action.error?.message || '' }}>
    {everSignedIn.current && <div className="h-full" hidden={!active} inert={adding || !active}>{children}</div>}
    {query.isPending ? <main className="grid h-dvh place-items-center bg-canvas text-muted" role="status">{t('Checking your Swttch account…')}</main> : query.isError ? <main className="grid h-dvh place-items-center bg-canvas text-foreground"><div><p role="alert">{query.error.message}</p><button type="button" className="mt-4 rounded-lg bg-selected px-4 py-2" onClick={() => void query.refetch()}>{t('Try again')}</button></div></main> : (!active || adding) && <div className={active ? 'fixed inset-0 z-[100] overflow-y-auto bg-canvas' : 'h-dvh overflow-y-auto bg-canvas'}><MemberSignIn canCancel={active} onClose={() => setAdding(false)} /></div>}
  </MemberContext.Provider>;
}
function MemberSignIn({ canCancel, onClose }: { canCancel: boolean; onClose: () => void }) {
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
  return <main className="flex min-h-full items-center justify-center px-8 py-16 text-foreground">
    <section className="w-full max-w-[30rem] text-center">
      <img src={appIcon} alt="" width={56} height={56} className="mx-auto mb-7 h-16 w-16 rounded-2xl" />
      <h1 className="text-[1.75rem] leading-snug font-semibold tracking-tight">{t('Welcome to Swttch')}</h1>
      {pending ? <div className="mt-9 space-y-4">
        <p role="status">{t('Complete sign-in in your browser.')}</p><p className="text-2xl font-semibold tracking-widest">{pending.userCode}</p>
        <p className="text-sm text-muted">{t('Check that this code matches the one in your browser.')}</p>
        {!poll.isError && <a className="block rounded-lg bg-foreground px-4 py-3 text-center font-medium text-canvas" href={pending.url} target="_blank" rel="noreferrer">{t('Open browser again')}</a>}
        <button type="button" className="rounded-lg bg-selected px-4 py-2" onClick={() => void cancel()}>{t(poll.isError ? 'Try again' : 'Cancel sign-in')}</button>
      </div> : <button type="button" className="mx-auto mt-8 block min-h-[44px] w-full max-w-[24rem] rounded-lg bg-foreground px-5 py-3 font-medium text-canvas transition-colors hover:bg-foreground/90 disabled:opacity-40" disabled={!available || start.isPending} onClick={() => start.mutate()}>{t(start.isPending ? 'Opening sign-in…' : 'Sign in or create an account')}</button>}
      {(start.error || poll.error || config.error) && <p className="mt-4 text-sm text-red-300" role="alert">{(start.error || poll.error || config.error)?.message}</p>}
      {config.data && !available && <p className="mt-4 text-sm leading-6 text-muted" role="status">{t('Sign-in is being configured. Please try again later.')}</p>}
      {canCancel && <button type="button" className="mt-6 text-sm text-muted underline underline-offset-4" onClick={() => { void cancel(); onClose(); }}>{t('Back to your workspace')}</button>}
    </section>
  </main>;
}
