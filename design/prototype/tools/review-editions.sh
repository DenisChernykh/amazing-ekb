#!/bin/sh
# Run with "sh tools/review-editions.sh" from design/prototype.
# Default mode checks the shipped examples and only writes ignored logs in .lab.
set -eu
unset CDPATH
cd "$(dirname "$0")/.."
mkdir -p .lab
unset ED_LOG ED_FRAMES ED_ART
run_edition_check() {
  report_name=$1
  script=$2
  shift 2
  ED_LOG=".lab/$report_name.json" node "tools/editions-$script.cjs" "$@"
}
case "${1:-}" in
 "")
  node tools/content.cjs
  run_edition_check quick-data content
  run_edition_check quick-cards checks chromium 320 1440 edit invite card focus
  run_edition_check quick-compare compare chromium 390 1440
  run_edition_check quick-report report chromium 320 390 1440
  ;;
 --rebuild)
  node tools/content.cjs
  run_edition_check ed-content content
  node tools/editions-frames.cjs
  node tools/editions-export.cjs chromium 390 --samples
  node tools/editions-export.cjs webkit 320
  node tools/editions-export.cjs firefox 1440
  run_edition_check ed-wall compare chromium --frames
  run_edition_check geometry2 compare chromium --geometry
  run_edition_check ed-layout-chromium checks chromium
  run_edition_check ed-layout-webkit checks webkit 320 390 900 901 1280 1440
  run_edition_check ed-layout-firefox checks firefox 320 390 901 1280 1440
  run_edition_check ed-axe checks chromium --axe 320 390 1440
  run_edition_check ed-compare-chromium compare chromium --axe 320 390 901 1440
  run_edition_check ed-compare-webkit compare webkit 320 390 1440
  run_edition_check ed-compare-firefox compare firefox 390 1440
  for engine in chromium webkit firefox
  do
   run_edition_check "ed-flow-$engine" flow "$engine" 390 1440
  done
  run_edition_check ed-flow-small-webkit flow webkit 320 1280 common
  run_edition_check ed-picks-chromium checks chromium edit --axe
  run_edition_check ed-picks-webkit checks webkit edit
  run_edition_check ed-picks-firefox checks firefox edit
  PRELIMINARY=1 node tools/check-docs.cjs chromium webkit firefox
  node tools/editions-summary.cjs
  run_edition_check ed-report-chromium report chromium --axe
  run_edition_check ed-report-webkit report webkit
  run_edition_check ed-report-firefox report firefox
  node tools/editions-summary.cjs --include-report
  node tools/capture.cjs chromium screenshots/comparison/editions 1440x960 'home=editions/' 'pair=editions/?step=invite&mode=pair&left=01&right=05&fit=1' 'cards=editions/report.html#cards' 'unique=editions/?step=focus'
  node tools/capture.cjs chromium screenshots/comparison/editions 1440x1180 'desktop=editions/?w=1440'
  node tools/capture.cjs chromium screenshots/comparison/editions 390 'small=editions/' 'letter=editions/?step=card&left=04&mode=solo&fit=1'
  ;;
 *)
  echo 'Use no arguments to check the guide, or --rebuild to regenerate the comparison.' >&2
  exit 2
  ;;
esac
