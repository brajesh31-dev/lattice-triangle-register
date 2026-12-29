# Bounded lattice triangle

Three dense coordinate pairs, each integer0..5, nonzero cross determinant required. Absolute determinant is doubled area. For every lattice point in row-major y/x order, compute three oriented edge cross products; all nonnegative or all nonpositive means included. An included point with zero product is boundary, else interior; other points outside. Count exactly once. Pick doubled area=2I+B−2. Edge gcd(|dx|,|dy|) counts boundary contributions including exactly one endpoint per edge.

Independent oracle computes unsigned shoelace area and sum of unsigned three subtriangle areas for point membership, zero subarea for boundary. Exhaust all 36³ ordered vertex triples and classify all36 points for valid cases. Degenerate rejected. SVG xpx20+32x, ypx180−32y, full polygon and true coordinate symbols. Applied/draft snapshots cloned, history32. Invalid draft retains applied state.
