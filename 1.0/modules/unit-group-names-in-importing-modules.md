# Unit Group Names In Importing Modules

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A unit group name such as `mass`, `length` or `pixel` can be used after `unit` in every module that references the library that declares it, not only in the declaring document.

## Motivation

Before this change, a unit group was only usable in the file that declared it, so libraries could not offer their unit groups as parameter or return types.

## Example Usage

```sc
import Socordia.Base.Units;

func distance(d: unit length) -> unit length {
    return d;
}

let m: unit mass = 5<kg>;
```

## Definition

No new syntax. `unit <group>` names the base unit of the group in every visible module.

## Behavior

- `unit <group>` resolves to the base unit of the group.
- A group name without `unit` does not name a type: in a type position a plain name only names a .NET type.
- Lookup checks the types of the current compilation first, then the referenced ones.
- `--no-default-imports` hides the unit group names along with the units.
- Two groups with the same name in different modules are not distinguished yet.

## Alternatives

Require the declaring file to be imported. This leaves the library's own types incomplete for consumers.

## Impact

- Compatibility: a group name written without `unit`, such as `let m: mass`, is no longer a type.
- Compiler: `CollectUnitGroupsStage` records each group with its base unit, and the library attribute carries the group name.
- LSP: the group names are offered in other modules.
- Tests: `DefaultImportTests.BaseUnitGroupNames_AreUsableInAConsumer` and `NoDefaultImports_HidesBaseUnitGroupNames`.

## Open Questions

- Out of scope for this proposal: disambiguating groups with the same name from two libraries is not part of it, as decided with the maintainer.
