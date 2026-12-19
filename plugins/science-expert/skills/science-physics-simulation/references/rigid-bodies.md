---
name: rigid-bodies
description: Inertia tensors, Newton-Euler equations, torque-free rotation and collision impulses, with the invariants that test them
when-to-use: Bodies that rotate, tumble, collide or carry mass distributions
---

# Rigid Bodies

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Quaternions_and_spatial_rotation (attitude kinematics), https://en.wikipedia.org/wiki/Symplectic_integrator. The inertia formulas and collision impulse are textbook results, not executed here: check each with a numerical integration over the body before relying on it

## Equations

- Translation: `m * dv/dt = F`, `dx/dt = v` (centre of mass).
- Rotation in the body frame: `I * dw/dt + w x (I * w) = tau`, with `I` the inertia tensor about the centre of mass and `w` the angular velocity.
- Attitude: `dq/dt = 0.5 * q (x) [0, w]` (Hamilton quaternion, `w` in the body frame). Renormalize `q` after each step.

## Inertia tensors

Closed forms to test against (mass `m`, SI):

| Body | Principal moments |
|------|-------------------|
| Solid sphere, radius r | `2/5 m r^2` on all axes |
| Solid box a x b x c | `m/12 (b^2 + c^2)`, `m/12 (a^2 + c^2)`, `m/12 (a^2 + b^2)` |
| Solid cylinder, radius r, height h, axis z | `m/12 (3 r^2 + h^2)` on x and y, `m r^2 / 2` on z |

Moving the reference point by `d` adds `m (|d|^2 I3 - d d^T)` (parallel-axis theorem).

## Invariants to test

- Torque-free: kinetic energy `0.5 w . (I w)` and the angular momentum magnitude `|I w|` (expressed in the world frame, the vector itself) are constant.
- A body spinning about its largest or smallest principal axis stays there; about the middle axis it flips (intermediate-axis effect). If your simulation does not show the flip, the cross term `w x (I w)` is missing.
- Total linear momentum is conserved without external force.

## Collisions

Impulse method: relative normal velocity `v_n`, restitution `e`, impulse `j = -(1 + e) v_n / (1/m1 + 1/m2 + ...)`. Test: `e = 1` conserves kinetic energy, `e = 0` leaves zero relative normal velocity, momentum is conserved in both. Contact stacking, friction cones and broad-phase detection belong to a physics engine, not to this skill (see `graphics-games` for GPU and engine work).
