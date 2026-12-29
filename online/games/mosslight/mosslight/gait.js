const { sin, cos, PI } = Math;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

// The stance foot travels back at the player's speed. During recovery the
// ankle rises and rolls, with two equal leg segments solving for the knee.
export function plantFoot(
  { thigh, shin, boot },
  phase,
  hip,
  speed,
  cadence,
  weight,
  sprint,
  length = 0.56,
  sole = 0.132,
) {
  const angle = Math.atan2(sin(phase), cos(phase));
  const reach = 0.232 + 0.038 * sprint;
  const stance = clamp((reach * cadence) / Math.max(0.1, speed), 0.34, 1.48);
  let heel = 0,
    roll = 0;
  let z = (angle / stance) * reach;
  if (Math.abs(angle) > stance) {
    const swing = (PI * ((angle > 0 ? angle : angle + 2 * PI) - stance)) / (2 * PI - 2 * stance);
    heel = sin(swing) ** 2 * weight * (0.252 + 0.07 * sprint + 0.093 * cos(swing));
    z = cos(swing) * reach + sin(2 * swing) * 0.092;
    roll = -0.45 * sin(2 * swing) * weight;
  }
  z *= weight;
  const down = hip - sole - heel;
  const bend = Math.acos(Math.min(1, Math.hypot(down, z) / length));
  const angleToBoot = Math.atan2(-z, down);
  thigh.rotation.x = angleToBoot + bend;
  shin.rotation.x = -2 * bend;
  boot.rotation.x = roll - angleToBoot + bend;
}
