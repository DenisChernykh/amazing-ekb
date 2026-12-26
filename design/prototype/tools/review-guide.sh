#!/bin/sh
# Run with sh from the checkout. Requires the local prototype server.
set -eu
unset CDPATH GUIDE_LOG ED_LOG
cd "$(dirname "$0")/.."
mkdir -p .lab/guide
node tools/content.cjs
case "${1:-}" in
 "")
  node tools/guide-review.cjs chromium
  GUIDE_LOG=.lab/guide/quick-layout.json node tools/guide-checks.cjs chromium 320 390 1440 home suggestions warm fir instant plan signature invite story
  ED_LOG=.lab/guide/quick-flows.json node tools/editions-flow.cjs guide chromium 390 features
  ;;
 --rebuild)
  node tools/guide-checks.cjs chromium --frames
  node tools/guide-checks.cjs chromium
  node tools/guide-checks.cjs webkit 320 390 768 901 1280 1440
  node tools/guide-checks.cjs firefox 320 390 768 901 1440
  node tools/guide-checks.cjs chromium --axe 320 390 1440
  node tools/guide-contrast.cjs
  node tools/editions-flow.cjs guide chromium 320 390 901 1440
  node tools/editions-flow.cjs guide webkit 320 390 1440
  node tools/editions-flow.cjs guide firefox 390 1440
  node tools/guide-review.cjs chromium --export
  node tools/guide-review.cjs webkit
  node tools/guide-review.cjs firefox
  ED_LOG=.lab/guide/previous.json node tools/editions-content.cjs
  node tools/capture.cjs chromium screenshots/guide/review 1440 'pair=guide/review.html?mode=pair#home'
  node tools/guide-summary.cjs
  ;;
 *) echo "sh tools/review-guide.sh [--rebuild]" >&2; exit 2 ;;
esac
