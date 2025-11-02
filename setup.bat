@echo off
echo Setting up NCERT Doubt Solver...

echo.
echo Installing backend dependencies...
cd backend
call npm install
cd ..

echo.
echo Installing frontend dependencies...
cd frontend
call npm install
cd ..

echo.
echo Setup complete!
echo.
echo Next steps:
echo 1. Copy .env.example to .env in both backend and frontend directories
echo 2. Fill in your API keys and database connection strings
echo 3. Run 'npm run dev' in backend directory
echo 4. Run 'npm start' in frontend directory
echo.
pause