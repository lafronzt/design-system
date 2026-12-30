#!/usr/bin/env bash
# Run after publishing to GitHub Packages: every package must exist and report public visibility.
set -euo pipefail

owner="${GITHUB_REPOSITORY_OWNER:?GitHub repository owner is required}"
failed=0
for package in tokens themes core icons react tailwind; do
  if visibility=$(gh api "/users/$owner/packages/npm/$package" --jq .visibility); then
    if [[ "$visibility" == public ]]; then
      printf '@%s/%s: public\n' "$owner" "$package"
      continue
    fi
    printf '::error::@%s/%s must be public. GitHub reported %s.\n' "$owner" "$package" "$visibility"
  else
    printf '::error::Cannot verify that @%s/%s is public. Check package existence and workflow access.\n' "$owner" "$package"
  fi
  failed=1
done
exit "$failed"
