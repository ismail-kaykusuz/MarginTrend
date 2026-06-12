@echo off
echo Process basladi - %date% %time%
echo Bu bir test process'idir
echo Stdout ciktisi buraya yazilacak
echo.

:loop
echo [%date% %time%] Process calisiyor...
timeout /t 2 /nobreak >nul
goto loop
