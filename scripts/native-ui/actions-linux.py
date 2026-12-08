import os, sys, subprocess, time
if os.environ.get('GITHUB_ACTIONS') != 'true': raise RuntimeError('Disposable runner required')
action=sys.argv[1]
def run(*args): return subprocess.check_output(args).decode().strip()
if action == 'choose-folder':
    time.sleep(1)
    subprocess.run(['xclip','-selection','clipboard'], input=sys.argv[2].encode(),check=True)
    run('xdotool','key','ctrl+l');time.sleep(.2)
    run('xdotool','key','ctrl+v');run('xdotool','key','Return');time.sleep(.6)
    run('xdotool','key','alt+o')
elif action in ('close-no','close-yes'):
    windows=run('xdotool','search','--onlyvisible','--name','^Swttch$').splitlines()
    run('xdotool','windowactivate','--sync',windows[0]);run('xdotool','key','alt+F4');time.sleep(1)
    run('xdotool','key','alt+n' if action=='close-no' else 'alt+y')
else: raise RuntimeError('Unknown native action')
print('NATIVE_DIALOG_ACTION '+action)
