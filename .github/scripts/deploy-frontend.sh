#!/usr/bin/env bash
# Installed on production as /usr/local/sbin/rsrqtclient-deploy.
# The deployment key can only invoke this command as rsrfrontend.
set -euo pipefail
umask 022

read -r command release checksum extra <<< "${SSH_ORIGINAL_COMMAND:-}"
if [[ "$command" != "deploy" || ! "$release" =~ ^[0-9a-f]{12}$ ||
      ! "$checksum" =~ ^[0-9a-f]{64}$ || -n "$extra" ]]; then
  echo "Expected deploy <12-character commit ID> <index SHA-256>." >&2
  exit 2
fi

base=/var/www/rsrquestions
live="$base/build"
deploy_dir="$base/.deploy"
exec 9>"$deploy_dir/lock"
flock 9

stage=$(mktemp -d "$deploy_dir/stage-$release.XXXXXX")
trap 'rm -rf -- "$stage"' EXIT
tar --no-same-owner --no-same-permissions -xf - -C "$stage"
printf '%s  %s\n' "$checksum" "$stage/index.html" | sha256sum --check --status
test -d "$stage/_app/immutable"
test -s "$stage/upload-instructions.md"

backup=$(mktemp -d "$deploy_dir/rollback-$release.XXXXXX")
cp -p "$live/index.html" "$backup/index.html"

# Publish assets before switching the entry point. Retain earlier hashed assets.
cp -a "$stage/_app/." "$live/_app/"
for name in alarm.mp3 favicon.png upload-instructions.md; do
  install -m 0644 "$stage/$name" "$live/$name"
done
install -m 0644 "$stage/index.html" "$live/.index-$release.html"
mv -f "$live/.index-$release.html" "$live/index.html"
printf 'Activated %s; previous index saved in %s\n' "$release" "$backup"
