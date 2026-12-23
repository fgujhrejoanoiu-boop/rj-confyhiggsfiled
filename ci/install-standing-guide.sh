#!/usr/bin/env bash
set -euo pipefail

REPO="${1:-fgujhrejoanoiu-boop/rj-confyhiggsfiled}"
BODY_FILE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/standing-guide-issue.md"

echo "Installing standing governance issue in ${REPO}..."
gh issue create \
  --repo "${REPO}" \
  --title "[Governance] Standing 100% Production & Verification Standards" \
  --body-file "${BODY_FILE}"
echo "Standing governance issue created."
