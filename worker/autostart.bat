@echo off
cd /d "%~dp0"
rem Worker kompyuter yonib, tizimga kirilganda o'zi ishga tushadi va uyqu rejimi o'chiriladi.
schtasks /Create /TN "UniBilimWorker" /TR "\"%~dp0run.bat\"" /SC ONLOGON /RL LIMITED /F
powercfg /change standby-timeout-ac 0
powercfg /change hibernate-timeout-ac 0
powercfg /change monitor-timeout-ac 15
echo.
echo Tayyor. Worker har safar tizimga kirganingizda ishga tushadi.
pause
