#!/usr/bin/env bash
# Creates a throwaway database emulating Supabase, applies migrations + seed, runs SQL tests.
set -euo pipefail
cd "$(dirname "$0")/.."
export PGHOST="${PGHOST:-localhost}" PGUSER="${PGUSER:-postgres}" PGPASSWORD="${PGPASSWORD:-postgres}"
DB="${TEST_DB:-deutsch_master_test}"
psql -q -d postgres -c "drop database if exists $DB" -c "create database $DB"
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f tests/db/supabase-bootstrap.sql
for f in supabase/migrations/*.sql; do psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$f"; done
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f supabase/seed.sql
echo "Database $DB ready."
TEST_DB="$DB" npx vitest run tests/db
