# Lattice Triangle Register

An independent plane geometry workbench for triangles with integer vertices. Edit three points on a six-by-six symbolic grid, view the actual point classification, count boundary and interior lattice points, and compare exact determinant area with Pick's theorem. No real maps, navigation, physical measurements, engineering or other operational purpose.

![Original triangle lattice study](site/art/register.svg)

[Open the register](https://brajesh31-dev.github.io/lattice-triangle-register/) · [Model](docs/MODEL.md) · [Sources](docs/PROVENANCE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md)

## Choose the vertices

The three vertices A,B,C each have integer x and y in 0 through5. Native labelled number fields edit the draft; duplicate or collinear vertices are invalid. Apply changes a valid distinct draft, Undo restores the previous applied snapshot, Reset returns to A=(0,0), B=(4,0), C=(0,4). Invalid drafts show only the lattice guide and keep the applied triangle intact. Up to32 previous applied triangles are retained for undo during the current page session.

| Study | Triangle vertices | Area | Interior | Boundary |
|---|---|---:|---:|---:|
| Right | (0,0),(4,0),(0,4) | 8 | 3 | 12 |
| Half unit | (0,0),(1,0),(0,1) | 0.5 | 0 | 3 |
| Offset | (1,1),(5,1),(3,4) | 6 | 4 | 6 |
| Reverse | (0,4),(4,0),(0,0) | 8 | 3 | 12 |
| Large | (0,0),(5,0),(0,5) | 12.5 | 6 | 15 |

For the initial triangle the strict interior points are (1,1),(2,1),(1,2). All twelve boundary points include the three vertices exactly once. Each edge contributes four to the boundary count via its coordinate difference gcd. Thus Pick's area equals 3+12/2−1=8. For the half-unit triangle there are no interior points, but three boundary points give area 1/2. Reversing vertex order changes the orientation sign without changing area or classification.

## Exact arithmetic and geometry

Let cross(a,b,p)=(b.x−a.x)(p.y−a.y)−(b.y−a.y)(p.x−a.x). Its absolute value for p=C and a=A,b=B is twice the area. A nondegenerate triangle is convex, so a lattice point is inside or on the boundary if the signed cross products for the three oriented edges all have the same weak sign. An included point is boundary if at least one product is zero, otherwise strictly interior. Iterate the 36 integer grid points once. The theorem for simple lattice polygons without holes states area I+B/2−1. Compare 2I+B−2 with the determinant's doubled area. Independently, summing gcd(|dx|,|dy|) over edges gives the boundary count, because each edge's endpoints are shared with adjacent edges.

The independent oracle computes doubled unsigned area via the shoelace sum and classifies a candidate point by splitting the triangle into three subtriangles. If their unsigned areas sum to the original area, the candidate is inside or boundary; a zero subarea distinguishes boundary. This oracle does not use signed edge-side agreement. Exhaust all 36³=46,656 ordered vertex triples, including degenerate inputs, and every grid point for valid states.

SVG coordinate mapping xpx=20+32x, ypx=180−32y within fixed viewBox200×200. Actual polygon vertices, orange boundary squares and green interior circles reflect the exact integer model; the table gives explicit coordinates, independent of color. The plots share a fixed scale and every outside point has a smaller gray circle.

```mermaid
flowchart TD
 A[Three declared lattice vertices] --> B{Nonzero determinant?}
 B -- No --> C[Retain applied triangle]
 B -- Yes --> D[Classify 36 points]
 D --> E[Interior and boundary counts]
 E --> F[Compare doubled Pick and determinant area]
 F --> G[Actual polygon and exact point list]
 G --> H[Apply / undo / reset]
```

## Run and verify

Serve site directory over HTTP; runtime has no dependencies. Node24 npm test checks all46,656 ordered triples using independent shoelace/subarea classification, compares exact areas/point arrays/gcd count, degenerate and invalid states, projection and history. Hosted browser fixture checks actual polygon points, point counts and specific coordinates, native keyboard and touch, draft isolation, invalid or degenerate draft, all presets and undo/reset. Four widths × two motion settings, strict viewport overflow, local table scroll, custom404 and no page errors. These are intended gates until actual hosted evidence.

## Sources and limits

MIT PRIMES Circle [Pick's theorem paper](https://math.mit.edu/research/highschool/primes/circle/documents/2025/Hannah-Carolena-Final.pdf), May 2025, provides factual theorem and lattice definitions. All symbolic examples, original code, diagrams and interface are independently written. No copied examples or figures. NASA broad independent educational inspiration only, no official affiliation or entry. No actual maps, users, measurements, data, persistence, external runtime or audio.

[Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Notice](NOTICE.md). Public source availability does not grant a distribution license.
