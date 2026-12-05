#!/usr/bin/env bash
# Liste les branches du dépôt GitHub qui n'ont aucune pull request ouverte.
# Après chaque fusion, il ne doit rester que main et les branches en cours de relecture.
# Code de retour 1 s'il reste une branche orpheline, pour que le gardien ne passe pas à côté.
set -euo pipefail

repo="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
principale="$(gh repo view --json defaultBranchRef --jq .defaultBranchRef.name)"
ouvertes="$(gh pr list --repo "$repo" --state open --limit 1000 --json headRefName --jq '.[].headRefName' | sort -u)"
branches="$(gh api "repos/$repo/branches" --paginate --jq '.[].name' | grep -vx "$principale" | sort -u || true)"
orphelines="$(comm -23 <(printf '%s\n' "$branches" | grep . || true) <(printf '%s\n' "$ouvertes" | grep . || true))"

if [ -z "$orphelines" ]; then
  echo "Aucune branche orpheline, chaque branche a une pull request ouverte."
  exit 0
fi
echo "Branches sans pull request ouverte, à vérifier puis supprimer :"
printf '  %s\n' $orphelines
echo "Avant de supprimer, vérifier que leur travail est dans main (voir docs/gardien-de-main.md §5)."
exit 1
