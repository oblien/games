#!/bin/sh
set -eu
cd "$(dirname "$0")/../.."
exec ./Play.command relic-runner
