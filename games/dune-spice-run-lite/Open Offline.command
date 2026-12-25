#!/bin/sh
set -eu
cd "$(dirname "$0")/../.."
exec ./Play.command dune-spice-run-lite
