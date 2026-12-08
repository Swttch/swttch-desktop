import os, sys, subprocess, time
if os.environ.get('GITHUB_ACTIONS') != 'true': raise RuntimeError('Disposable runner required')
action=sys.argv[1]
def run(*args): return subprocess.check_output(args).decode().strip()
if action == 'choose-folder':
    deadline=time.time()+15
    while time.time()<deadline:
        found=subprocess.run(['xdotool','search','--onlyvisible','--name','프로젝트|Select.*Folder|Open.*Folder'],capture_output=True,text=True)
        if found.returncode==0:
            picker=found.stdout.splitlines()[-1];run('xdotool','windowactivate','--sync',picker);break
        time.sleep(.2)
    else: raise RuntimeError('Native folder dialog not found')
    subprocess.run(['xclip','-selection','clipboard'], input=sys.argv[2].encode(),check=True)
    run('xdotool','key','ctrl+l');run('xdotool','key','ctrl+a');time.sleep(.2)
    run('xdotool','key','ctrl+v');time.sleep(.4);run('xdotool','key','Return');time.sleep(3)
    geometry=dict(line.split('=',1) for line in run('xdotool','getwindowgeometry','--shell',picker).splitlines() if '=' in line)
    run('xdotool','mousemove','--window',picker,str(int(geometry['WIDTH'])-50),str(int(geometry['HEIGHT'])-26));run('xdotool','click','1');time.sleep(.5)
elif action in ('close-no','close-yes'):
    windows=run('xdotool','search','--onlyvisible','--name','^Swttch$').splitlines()
    run('xdotool','windowactivate','--sync',windows[0]);run('xdotool','key','alt+F4');time.sleep(1)
    run('xdotool','key','Escape' if action=='close-no' else 'Return')
else: raise RuntimeError('Unknown native action')
from gi.repository import Gdk
root=Gdk.get_default_root_window()
if root:
    width,height=root.get_width(),root.get_height()
    pixbuf=Gdk.pixbuf_get_from_window(root,0,0,width,height)
    pixbuf.savev(os.path.join(os.getcwd(),'artifacts/native-ui-evidence','native-'+action+'.png'),'png',[],[])
print('NATIVE_DIALOG_ACTION '+action)
