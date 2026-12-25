#!/bin/bash
# Ends (and so wakes the manager) when disk or memory of the live server gets critical. Reads only.
end=$(( $(date +%s) + ${1:-7200} ))
while [ "$(date +%s)" -lt $end ]; do
  disk=$(df --output=avail -BG /home | tail -1 | tr -dc 0-9); mem=$(awk '/MemAvailable/{print int($2/1048576)}' /proc/meminfo)
  mine=$(( $(cat /sys/fs/cgroup/gameswarm.slice/memory.current) / 1073741824 ))
  if [ "$disk" -lt 18 ] || [ "$mem" -lt 3 ]; then echo "CRITICAL $(date +%H:%M) disk ${disk}G free, memory ${mem}G available, my slice ${mine}G"; exit 0; fi
  sleep 20
done
echo "OK until $(date +%H:%M): disk ${disk}G free, memory ${mem}G available, my slice ${mine}G"
