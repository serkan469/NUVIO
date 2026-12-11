#!/usr/bin/env bash
# Yerel, geçici bir PostgreSQL kümesinde migration + RLS denemesi. Gerçek Supabase gerektirmez.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PGBIN="${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin | tail -1)}"
DIR="$(mktemp -d)"
PORT="${PORT:-55432}"
cleanup() { "$PGBIN/pg_ctl" -D "$DIR/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DIR"; }
trap cleanup EXIT
"$PGBIN/initdb" -D "$DIR/data" -U postgres -A trust --locale=C.UTF-8 >/dev/null
"$PGBIN/pg_ctl" -D "$DIR/data" -o "-p $PORT -k $DIR -c listen_addresses=''" -l "$DIR/log" start >/dev/null
P="psql -h $DIR -p $PORT -U postgres -v ON_ERROR_STOP=1 -q"
$P -d postgres -c "create database nuvio_test"
# Supabase taklidi: roller, auth.users ve auth.uid()
$P -d nuvio_test <<'SQL'
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
SQL
$P -d nuvio_test -f "$HERE/../migrations/0001_nuvio_init.sql"
# Supabase'deki geniş varsayılan yetkilerin karşılığı: koruma yalnızca RLS'ye kalır (en kötü durum denemesi)
$P -d nuvio_test -c "grant usage on schema public to anon, authenticated; grant select on all tables in schema public to anon, authenticated; grant insert, update, delete on all tables in schema public to anon, authenticated;"
$P -d nuvio_test -f "$HERE/rls_test.sql"
