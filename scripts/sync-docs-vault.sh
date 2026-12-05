#!/usr/bin/env bash
# Copie la documentation validée (docs/ sur origin/main) vers un dossier local, par exemple un coffre Obsidian.
# Les pages, les images et les schémas interactifs sont copiés, les liens des pages réécrits vers les copies (scripts/doc-links.mjs).
# Le dépôt reste la seule source, la copie est refaite à l'identique et jamais modifiée à la main.
# Le dossier cible se règle une fois par machine, hors du dépôt :
#   git config flamel.vaultDir "/chemin/absolu/vers/le/dossier"
# Sans ce réglage, le script ne fait rien. Lancé par le crochet post-merge (scripts/install-git-hooks.sh), ou à la main.
# Seules les copies listées dans le manifeste de la copie précédente sont effacées, jamais une note écrite à la main, ni un chemin qui sortirait du dossier.

set -euo pipefail

RACINE="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
CIBLE_PROJET="$(git -C "$RACINE" config --get flamel.vaultDir || true)"
[ -n "$CIBLE_PROJET" ] || exit 0
CIBLE_PROJET="${CIBLE_PROJET/#\~/$HOME}"
if [ ! -d "$CIBLE_PROJET" ]; then
  echo "flamel.vaultDir pointe vers un dossier absent : $CIBLE_PROJET" >&2
  exit 0
fi

REF="origin/main"
git -C "$RACINE" rev-parse --verify --quiet "$REF" > /dev/null || exit 0

CIBLE="$CIBLE_PROJET/Documentation technique"
PREFIXE="Flamel - "
MANIFESTE="$CIBLE/.flamel-manifest"
mkdir -p "$CIBLE"

# 1. Tout est construit dans un dossier temporaire, la copie en place n'est touchée qu'en cas de succès.
TEMP="$(mktemp -d "$CIBLE/.flamel-copie.XXXXXX")"
trap 'rm -rf -- "$TEMP"' EXIT
touch "$TEMP/.flamel-manifest"

git -C "$RACINE" ls-tree -r -z --name-only "$REF" -- docs |
while IFS= read -r -d '' fichier; do
  nom="${fichier#docs/}"
  nom="$PREFIXE${nom//\//, }"
  case "$fichier" in
    *.md) git -C "$RACINE" show "$REF:$fichier" | node "$RACINE/scripts/doc-links.mjs" "$fichier" > "$TEMP/$nom" ;;
    *.png|*.jpg|*.jpeg|*.svg|*.html) git -C "$RACINE" show "$REF:$fichier" > "$TEMP/$nom" ;;
    *) continue ;;
  esac
  printf '%s\n' "$nom" >> "$TEMP/.flamel-manifest"
done

# 2. Retrait des seules copies de la fois précédente, puis mise en place des nouvelles.
if [ -f "$MANIFESTE" ]; then
  while IFS= read -r ancien; do
    case "$ancien" in */*) ;; "$PREFIXE"*) rm -f -- "$CIBLE/$ancien" ;; esac
  done < "$MANIFESTE"
fi
find "$TEMP" -maxdepth 1 -type f -name "$PREFIXE*" -exec mv -f -- {} "$CIBLE/" \;
mv -f -- "$TEMP/.flamel-manifest" "$MANIFESTE"

cat > "$CIBLE/LISEZ-MOI copie automatique de Flamel.md" <<EOF
# Copie automatique de la documentation de Flamel

Ce dossier est une copie conforme de \`docs/\` (pages, images et schémas interactifs) sur la branche \`main\` du dépôt \`vibe-coding-arena-ll\`.
Chaque fichier porte le préfixe « $PREFIXE », toute modification faite dans ces copies est effacée à la copie suivante.
Une note personnelle peut vivre ici sans risque, seules les copies listées dans \`.flamel-manifest\` sont remplacées.

Dernière copie, $(date '+%Y-%m-%d %H:%M'), commit \`$(git -C "$RACINE" rev-parse --short "$REF")\`.
EOF

echo "Documentation de main copiée dans $CIBLE"
