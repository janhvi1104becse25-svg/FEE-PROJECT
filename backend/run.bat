@echo off
rem Compiles and starts the Skill Exchange Java API on http://localhost:8080/api
if not exist out mkdir out
dir /s /b src\main\java\*.java > sources.txt
javac -d out @sources.txt
if errorlevel 1 exit /b 1
java -cp out com.skillexchange.Main
