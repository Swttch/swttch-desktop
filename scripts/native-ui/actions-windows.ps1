param([string]$Action,[string]$Text)
if($env:GITHUB_ACTIONS -ne 'true'){throw 'Disposable runner required'}
Add-Type -AssemblyName System.Windows.Forms,System.Drawing,UIAutomationClient,UIAutomationTypes
Add-Type -TypeDefinition @'
using System;using System.Text;using System.Runtime.InteropServices;
public class NativeWindowActions{
 [DllImport("user32.dll")]static extern bool EnumWindows(EnumProc callback,IntPtr p);delegate bool EnumProc(IntPtr h,IntPtr p);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetWindowText(IntPtr h,StringBuilder s,int n);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetClassName(IntPtr h,StringBuilder s,int n);
 [DllImport("user32.dll")]static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll")]static extern bool SetForegroundWindow(IntPtr h);
 [DllImport("user32.dll")]static extern bool ShowWindow(IntPtr h,int state);
 public static void Focus(IntPtr h){ShowWindow(h,9);SetForegroundWindow(h);}
 [DllImport("user32.dll")]static extern bool PostMessage(IntPtr h,uint m,IntPtr w,IntPtr l);
 public static void Close(){EnumWindows((h,p)=>{var s=new StringBuilder(512);var c=new StringBuilder(128);GetWindowText(h,s,512);GetClassName(h,c,128);if(IsWindowVisible(h)&&s.ToString()=="Swttch"&&c.ToString()!="#32770"){PostMessage(h,0x10,IntPtr.Zero,IntPtr.Zero);return false;}return true;},IntPtr.Zero);}
}
'@
function NativeDialogs { @([System.Windows.Automation.AutomationElement]::RootElement.FindAll([System.Windows.Automation.TreeScope]::Children,[System.Windows.Automation.Condition]::TrueCondition) | Where-Object { $_.Current.ClassName -eq '#32770' }) }
function SaveNativeSnapshot { $bounds=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds;$bitmap=New-Object System.Drawing.Bitmap($bounds.Width,$bounds.Height);$graphics=[System.Drawing.Graphics]::FromImage($bitmap);$graphics.CopyFromScreen($bounds.Location,[System.Drawing.Point]::Empty,$bounds.Size);$bitmap.Save((Join-Path (Get-Location) ("artifacts/native-ui-evidence/native-$Action.png")),[System.Drawing.Imaging.ImageFormat]::Png);$graphics.Dispose();$bitmap.Dispose() }
if($Action -eq 'cancel-picker'){foreach($dialog in (NativeDialogs)){foreach($button in $dialog.FindAll([System.Windows.Automation.TreeScope]::Descendants,[System.Windows.Automation.Condition]::TrueCondition)){if($button.Current.ControlType -eq [System.Windows.Automation.ControlType]::Button -and $button.Current.Name -eq 'Cancel' -and $button.Current.IsEnabled){$button.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke();exit 0}}};exit 0}
if($Action -eq 'close-no' -or $Action -eq 'close-yes'){[NativeWindowActions]::Close()}
if($Action -eq 'choose-folder'){
 $until=(Get-Date).AddSeconds(15)
 do { $dialogs=[System.Windows.Automation.AutomationElement]::RootElement.FindAll([System.Windows.Automation.TreeScope]::Children,[System.Windows.Automation.Condition]::TrueCondition);$ready=@($dialogs | Where-Object { $_.Current.ClassName -eq "#32770" }).Count -gt 0;if(!$ready){Start-Sleep -Milliseconds 100} } while(!$ready -and (Get-Date) -lt $until)
 if(!$ready){throw "Native folder dialog not found"}
 $dialog=(NativeDialogs)[0];[NativeWindowActions]::Focus([IntPtr]$dialog.Current.NativeWindowHandle);$dialog.SetFocus();Start-Sleep -Milliseconds 300
 SaveNativeSnapshot
 [System.Windows.Forms.Clipboard]::SetText($Text)
 [System.Windows.Forms.SendKeys]::SendWait('^l');Start-Sleep -Milliseconds 100
 [System.Windows.Forms.SendKeys]::SendWait('^v');Start-Sleep -Milliseconds 400;[System.Windows.Forms.SendKeys]::SendWait('{ENTER}');Start-Sleep -Milliseconds 500
}
$wanted=if($Action -eq 'close-no'){'^No$|아니요'}elseif($Action -eq 'close-yes'){'^Yes$|예'}else{'^Select Folder$|^Select$|^Open$|폴더 선택'}
$deadline=(Get-Date).AddSeconds(10)
do{
 $windows=[System.Windows.Automation.AutomationElement]::RootElement.FindAll([System.Windows.Automation.TreeScope]::Children,[System.Windows.Automation.Condition]::TrueCondition)
 if($Action -eq 'choose-folder' -and @($windows | Where-Object { $_.Current.ClassName -eq '#32770' }).Count -eq 0){Write-Output 'NATIVE_DIALOG_ACTION choose-folder accepted by location entry';exit 0}
 foreach($window in $windows){
  if($window.Current.ClassName -ne '#32770'){continue}
  $buttons=$window.FindAll([System.Windows.Automation.TreeScope]::Descendants,(New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::Button)))
  foreach($button in $buttons){if($button.Current.Name -match $wanted -and $button.Current.IsEnabled){$pattern=$button.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern);$pattern.Invoke();Write-Output "NATIVE_DIALOG_ACTION $Action";exit 0}}
 }
 Start-Sleep -Milliseconds 100
}while((Get-Date) -lt $deadline)
SaveNativeSnapshot
$state=@(foreach($dialog in (NativeDialogs)){foreach($control in $dialog.FindAll([System.Windows.Automation.TreeScope]::Descendants,[System.Windows.Automation.Condition]::TrueCondition)){[PSCustomObject]@{name=$control.Current.Name;type=$control.Current.ControlType.ProgrammaticName;id=$control.Current.AutomationId;enabled=$control.Current.IsEnabled}}})
$state | ConvertTo-Json -Depth 4 | Set-Content -Encoding UTF8 "artifacts/native-ui-evidence/native-$Action-controls.json"
throw "Native dialog button not found for $Action"
