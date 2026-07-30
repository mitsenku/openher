@echo off
REM ============================================
REM  leettrack - Windows Installation Script
REM ============================================
echo.
echo  ========================================
echo   leettrack - LeetCode Tracker CLI
echo   Windows Installation
echo  ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [!] Node.js is not installed.
    echo [*] Checking for winget...
    
    where winget >nul 2>nul
    if %ERRORLEVEL% NEQ 0 (
        echo [X] winget not found. Please install Node.js manually:
        echo     https://nodejs.org/en/download/
        echo.
        pause
        exit /b 1
    )
    
    echo [*] Installing Node.js LTS via winget...
    winget install OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
    
    if %ERRORLEVEL% NEQ 0 (
        echo [X] Failed to install Node.js. Please install manually:
        echo     https://nodejs.org/en/download/
        echo.
        pause
        exit /b 1
    )
    
    echo [+] Node.js installed successfully.
    echo [!] You may need to restart your terminal for PATH changes to take effect.
    echo.
    
    REM Refresh PATH
    set "PATH=%ProgramFiles%\nodejs;%PATH%"
)

REM Display Node.js version
echo [+] Node.js version:
node --version
echo.

REM Install npm dependencies
echo [*] Installing dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [X] Failed to install dependencies.
    pause
    exit /b 1
)
echo [+] Dependencies installed.
echo.

REM Link globally
echo [*] Linking leettrack globally...
call npm link
if %ERRORLEVEL% NEQ 0 (
    echo [X] Failed to link globally. Try running as Administrator.
    echo [*] You can still use: node bin\leettrack.js
    echo.
) else (
    echo [+] Linked globally. You can now use "leettrack" from anywhere.
    echo.
)

REM Verify installation
echo [*] Verifying installation...
echo.
node bin\leettrack.js --version
echo.

echo  ========================================
echo   Installation Complete!
echo  ========================================
echo.
echo  Usage:
echo    leettrack stats ^<username^>
echo    leettrack today ^<username^>
echo    leettrack daily ^<username^>
echo    leettrack streak ^<username^>
echo    leettrack compare ^<user1^> ^<user2^>
echo    leettrack track ^<username^>
echo    leettrack list
echo.
echo  Add --pretty for colored human-readable output.
echo.
pause
