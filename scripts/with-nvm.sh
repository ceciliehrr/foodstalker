#!/usr/bin/env bash
# Loads nvm and switches Node to match .nvmrc so npm scripts work in stale shells / IDE terminals.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
PATH="$ROOT/node_modules/.bin:$PATH"

export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
# På GitHub Actions (CI) har setup-node allerede riktig Node fra .nvmrc, og nvm nekter
# å kjøre når npm har satt npm_config_prefix (avslutter med kode 11). Hopp over nvm der.
if [[ -z "${CI:-}" && -s "$NVM_DIR/nvm.sh" ]]; then
  # Lokalt kan npm også ha satt denne, og da nekter nvm på samme måte
  unset npm_config_prefix
  # shellcheck source=/dev/null
  . "$NVM_DIR/nvm.sh"
  if [[ -f .nvmrc ]]; then
    nvm install >/dev/null
    nvm use >/dev/null
  fi
fi

exec "$@"
