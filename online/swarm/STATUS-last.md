# Swarm status (updated 07:18, 25 Dec 2026)
Session broke off at ~05:45, everything relaunched 07:13-07:18 at the user's request ("restore everything" = resume all work). Nothing committed or published.
Builds (scripts/build-<id>.js, 2 rounds, soft deadline 09:10-09:40): mosslight wf_62734c08-144 | nightfall wf_86f93a3a-7d9 | rooftails wf_3eb48db1-ab3 | rainbow-mower wf_87320752-732 | katun-3d wf_f4656637-613 | league-of-football wf_cd5e5694-dfc | claudecraft-arena wf_860151d7-d36 | archery wf_9f280315-c05 | store-clerk wf_54448503-426 | posljednji-junak-3d wf_a673a2c0-06b | odbrana-3d wf_a7c2e03c-a2c
Also running: finish-foundation (stage, audio, gfx), finish-bicycle-plan, finish-plan2 (14 wave 2 plans)
When a plan lands: make-build.mjs <id> <deadline> 2; Workflow({scriptPath}); restart plans.mjs --wait 7000
Protection: gameswarm.slice memory 14G/18G, cpu weight 20; testkit slots wait below 7 GB free (after 4 min below 4 GB); guard.sh
Lab: retries slow worker start, 45 s limit in onvo-pin only.
Open for the manager: stage.flow callback; README/ONLINE/catalog; final checks and report; wave 2 builds.
