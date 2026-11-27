#!/usr/bin/env bash
# Compiles and starts the Skill Exchange Java API on http://localhost:8080/api
set -e
cd "$(dirname "$0")"
mkdir -p out
javac -d out $(find src/main/java -name '*.java')
exec java -cp out com.skillexchange.Main
