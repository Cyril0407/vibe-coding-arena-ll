#!/usr/bin/env bash
# Installe le crochet Git qui recopie la documentation de main après chaque récupération (git pull, git merge).
# Fonctionne aussi dans un worktree et respecte core.hooksPath. Refuse d'écraser un crochet post-merge qui n'est pas le sien.

set -euo pipefail

RACINE="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
DOSSIER_CROCHETS="$(git -C "$RACINE" rev-parse --path-format=absolute --git-path hooks)"
CROCHET="$DOSSIER_CROCHETS/post-merge"
mkdir -p "$DOSSIER_CROCHETS"

if [ -e "$CROCHET" ] && ! grep -q 'sync-docs-vault.sh' "$CROCHET"; then
  echo "Un crochet post-merge existe déjà ($CROCHET), rien n'a été modifié." >&2
  exit 1
fi

cat > "$CROCHET" <<'EOF'
#!/usr/bin/env bash
script="$(git rev-parse --show-toplevel)/scripts/sync-docs-vault.sh"
if [ -x "$script" ]; then "$script" || true; fi
EOF
chmod +x "$CROCHET"

echo "Crochet post-merge installé dans $CROCHET"
