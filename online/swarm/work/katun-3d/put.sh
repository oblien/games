#!/bin/bash
# put.sh file ... : checks file.new and moves it into place
for f in "$@"; do node --input-type=module --check < "$f.new" && mv "$f.new" "$f" && echo "ok $f"; done
