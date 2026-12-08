@echo off
set BASE_DIR=%~dp0
set MAVEN_BIN=%BASE_DIR%.mvn\wrapper\dists\apache-maven-3.9.9\bin\mvn.cmd
if not exist "%MAVEN_BIN%" (
  powershell -NoProfile -Command "$u='https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip'; Invoke-WebRequest $u -OutFile '%BASE_DIR%.mvn\wrapper\apache-maven.zip'; Expand-Archive -Force '%BASE_DIR%.mvn\wrapper\apache-maven.zip' '%BASE_DIR%.mvn\wrapper\dists'; Remove-Item '%BASE_DIR%.mvn\wrapper\apache-maven.zip'"
)
call "%MAVEN_BIN%" %*
