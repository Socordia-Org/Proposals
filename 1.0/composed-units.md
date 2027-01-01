# Composed Units From Multiplication

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

Multiplying two units produces a composed unit type. Repeated units fold into a power, and different units form a combined name.

## Motivation

Areas, speeds and energies are products of units. Without composition, each of these needs a manual declaration.

## Example Usage

```sc
let area = 6<m> * 2<m>;        // m² (M2)
let cube = 3<m> * 4<m²>;       // m³ (M3)
let mixed = 2<m> * 3<s>;       // M_Times_S
```

## Definition

```sc
<unit> * <unit>
unit m*m
12<m*m>
```

## Behavior

- Repeated units fold into a power: `m * m` is `m²`.
- Different units form the name `_Times_`: `m * s` is `M_Times_S`.
- Different units are not converted: `m * cm` is `M_Times_Cm`.
- The raw values are multiplied and wrapped in the composed type.
- A product that has no declared unit has no conversion rules, so mixing it with another unit is an error.
- The written form `m*m` and the name `m²` refer to the same type.
- `Compose` looks for a declared unit in the module and its references first.

## Alternatives

Require a declaration for every product. This is what the language did before, and it repeats work for common cases.

## Impact

- Compatibility: products of units were rejected before.
- Compiler: `CompositeUnitCollector` and `Utils.CreateUnitProduct`.
- LSP: composed names appear as types.
- Tests: `FeatureTests.MultiplyingTwoUnits_ComposesTheResultType`.

## Open Questions

- The semantics of division (`a / b`) are not decided.
