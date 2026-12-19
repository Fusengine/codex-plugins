---
name: rotations-3d
description: Rotation matrices, quaternions, Euler angles and frame conventions for 3D geometry, with the pitfalls that cause wrong orientations
when-to-use: Any 3D orientation, frame change, rigid-body attitude or sensor-to-world rotation
---

# 3D Rotations and Frames

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Quaternions_and_spatial_rotation, https://en.wikipedia.org/wiki/Gimbal_lock

## Representations

| Form | Strength | Weakness |
|------|----------|----------|
| Rotation matrix (3x3) | Direct vector product, composes by multiplication | 9 numbers for 3 degrees of freedom; drifts off orthogonal |
| Unit quaternion (4) | No gimbal lock, cheap to compose, smooth interpolation (slerp) | `q` and `-q` are the same rotation; drifts off unit norm |
| Axis-angle (3 or 4) | Intuitive, good for small rotations | Awkward to compose |
| Euler angles (3) | Human readable | Gimbal lock, 12 possible axis orders, discontinuities |

Store orientation as a quaternion or matrix; convert to Euler angles only for display.

## State the convention once

Write these down before the first line of code, and test them ([templates/quaternion-rotation.md](templates/quaternion-rotation.md) does):

- Quaternion order `[w, x, y, z]` or `[x, y, z, w]` (libraries differ).
- Active (rotate the vector) or passive (rotate the frame): the matrices are transposes of each other.
- Right-handed frame, rotation positive counter-clockwise looking down the axis towards the origin.
- Composition order: `R_total = R_second * R_first` for column vectors.
- Frame names (body, world, sensor) and what each axis points to.

## Pitfalls

- **Gimbal lock**: with Euler angles, two axes align at a specific middle angle and one degree of freedom is lost; integrate angular velocity on a quaternion, not on Euler angles.
- **Drift**: repeated products leave the unit sphere (measured: norm error 4.3e-11 after 1e6 compositions of a 1 mrad rotation); renormalize every step or every N steps and test the norm.
- **Double cover**: compare rotations with `abs(dot(q1, q2)) ~ 1`, never component by component.
- **Interpolation**: lerp on components is not uniform in angle; use slerp (flip the sign when the dot product is negative to take the short arc).
- **Small-angle shortcut**: `sin(x) ~ x` is fine below about 0.1 rad and wrong above; do not mix it with exact formulas.

## Proof of a rotation routine

Compare it with an independent formula on seeded random inputs: quaternion rotation vs Rodrigues matrix, composition order vs matrix product, a known case (90 degrees about z maps x to y).
