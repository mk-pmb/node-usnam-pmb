#!/bin/bash
# -*- coding: utf-8, tab-width: 2 -*-


function all_tests () {
  export LANG{,UAGE}=en_US.UTF-8  # make error messages search engine-friendly
  set -o errexit -o pipefail
  trap 'echo T: "Failed at $BASH_SOURCE line $LINENO: $BASH_COMMAND" >&2' ERR
  local SELFPATH="$(readlink -m -- "$BASH_SOURCE"/..)"
  cd -- "$SELFPATH" || return $?
  # local REPO_DIR="$(readlink -m -- "$BASH_SOURCE"/../..)"
  # cd -- "$REPO_DIR" || return $?

  local N_PASS=0 N_FAIL=0
  all_simple_tests

  [ "$N_PASS" -ge 1 ] || return 4$(
    echo E: "No tests passed! $N_FAIL tests failed." >&2)
  [ "$N_FAIL" == 0 ] || return 4$(
    echo E: "$N_FAIL tests failed! ($N_PASS tests passed.)" >&2)
  echo D: "All $N_PASS tests passed."
}


function one_simple_test () {
  local CODE="$1" WANT="$2" VAL=
  if [ "${WANT:0:1}" == $'\n' ]; then
    # unindent
    VAL="${WANT:1}"
    VAL=$'\n'"${VAL%%[^ ]*}"
    WANT="${WANT//"$VAL"/$'\n'}"
    WANT="${WANT#$'\n'}"
    WANT="${WANT%$'\n'}"
    VAL=
  fi

  echo ">>--->> $FUNCNAME: $CODE <<---<<"
  case "$CODE" in
    '= '* ) CODE="console.log(${CODE:2});";;
  esac

  VAL='pass'
  diff -sU 9009009 --label='expected' <(echo "$WANT") --label='actual' <(
    nodejs --require .. --eval "$CODE" 2>&1 ||
    echo "!! node.js failed !! rv=$?" ) || VAL='fail'
  let "N_${VAL^^} += 1"
  echo
}


function all_simple_tests () {
  local RV_LINE=$'\n    !! node.js failed !! rv=1'

  one_simple_test '= 8-2' 6
  one_simple_test '= Math.ceil(3.1415)' 4

  one_simple_test '= Math.ceiling(3.1415)' '
    ⚠⛍⚠ TypeError ⚠⛍⚠ Math.ceiling is not a function
        ⌘️ ¬ ⌖ [eval] ㏑1'"$RV_LINE"

  one_simple_test 'require("vtry").default()' '
    ⚠⛍⚠ TypeError ⚠⛍⚠ f must be a function
        ⌘️ ¬ 📦️vtry/vtry.mjs ㏑30
        ⌘️ needFunc 📦️vtry/vtry.mjs ㏑30
        ⌘️ Module.vtry 📦️vtry/vtry.mjs ㏑35'"$RV_LINE"

  one_simple_test 'import("vtry").then(m => m.default())' '
    ⚠⛍⚠ TypeError ⚠⛍⚠ f must be a function
        ⌘️ needFunc 📦️vtry/vtry.mjs ㏑30
        ⌘️ Module.vtry 📦️vtry/vtry.mjs ㏑35'"$RV_LINE"
}










all_tests "$@"; exit $?
