#!/usr/bin/env bash
# Installe le crochet Git qui recopie la documentation de main après chaque récupération (git pull, git merge).

set -euo pipefail

RACINE="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
CROCHET="$RACINE/.git/hooks/post-merge"

cat > "$CROCHET" <<'EOF'
#!/usr/bin/env bash
"$(git rev-parse --show-toplevel)/scripts/sync-docs-vault.sh" || true
EOF
chmod +x "$CROCHET"

echo "Crochet post-merge installé"
