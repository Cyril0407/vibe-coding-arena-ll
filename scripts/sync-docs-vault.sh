#!/usr/bin/env bash
# Copie la documentation validée (docs/ sur origin/main) vers un dossier local, par exemple un coffre Obsidian.
# Le dépôt reste la seule source, la copie est refaite à l'identique et jamais modifiée à la main.
# Le dossier cible se règle une fois par machine, hors du dépôt :
#   git config flamel.vaultDir "/chemin/vers/le/dossier"
# Sans ce réglage, le script ne fait rien. Lancé par le crochet post-merge (scripts/install-git-hooks.sh), ou à la main.

set -euo pipefail

RACINE="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
CIBLE_PROJET="$(git -C "$RACINE" config --get flamel.vaultDir || true)"
[ -n "$CIBLE_PROJET" ] && [ -d "$CIBLE_PROJET" ] || exit 0

REF="origin/main"
git -C "$RACINE" rev-parse --verify --quiet "$REF" > /dev/null || exit 0

CIBLE="$CIBLE_PROJET/Documentation technique"
PREFIXE="Flamel - "
mkdir -p "$CIBLE"

for ancienne in "$CIBLE/$PREFIXE"*.md; do
  [ -e "$ancienne" ] && rm -- "$ancienne"
done

git -C "$RACINE" ls-tree -r --name-only "$REF" -- docs | grep '\.md$' | while read -r fichier; do
  nom="${fichier#docs/}"
  nom="${nom//\//, }"
  git -C "$RACINE" show "$REF:$fichier" > "$CIBLE/$PREFIXE$nom"
done

cat > "$CIBLE/LISEZ-MOI copie automatique de Flamel.md" <<EOF
# Copie automatique de la documentation de Flamel

Ce dossier est une copie conforme de \`docs/\` sur la branche \`main\` du dépôt \`vibe-coding-arena-ll\`.
Chaque fichier porte le préfixe « $PREFIXE », toute modification faite ici est effacée à la copie suivante.

Dernière copie, $(date '+%Y-%m-%d %H:%M'), commit \`$(git -C "$RACINE" rev-parse --short "$REF")\`.
EOF

echo "Documentation de main copiée dans $CIBLE"
