# Prefixed Unit Names

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A unit group marked `prefixed` accepts names with a metric prefix, such as `kW`, `cm` or `mg`, without a separate declaration. The compiler creates the type and both conversion rules.

## Motivation

Declaring every prefixed unit by hand repeats the same rule with a different factor. The prefix form makes the family complete with one marker.

## Example Usage

```sc
unit_group power of f64 {
    W;
} prefixed

let engine: unit kW = 3<kW>;
let watts = engine as unit W;     // 3000 W
```

## Definition

```sc
unit_group <name> of <base type> { <units> } prefixed
```

## Behavior

- A unit name that matches no declared type is split into a prefix and a remaining unit.
- Supported prefixes: `k`, `M`, `G`, `T`, `m`, `c`, `d`, `n`.
- The type name is written out, for example `KiloWatt` or `MilliWatt`.
- The rule between the prefixed unit and its remaining unit uses the prefix factor, for example `kW` to `W` with factor 1000.
- Without `prefixed`, names are not split.
- If two families would build the same type, the compiler reports the conflict with its position.
- `kWh` and `mAh` use the composition of a base unit and a member unit.

## Alternatives

Generate every prefix for every unit. This would create many unused types.

## Impact

- Compatibility: an unknown unit name was an error before and still is outside a `prefixed` group.
- Compiler: `CollectUnitGroupsStage`, `UnitTypeFactory` and `EmitPrefixedUnitConversionsStage`.
- LSP: prefixed names appear as types.
- Tests: `FeatureTests` covers the no-declaration case, the factor in both directions, declared units winning and conflicts.

## Open Questions

- Prefixes on cubic units scale the cube, not the side length. Conventional cubic units stay declared.
