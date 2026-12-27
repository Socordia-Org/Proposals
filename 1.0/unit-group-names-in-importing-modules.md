# Unit Group Names In Importing Modules

Status: Accepted\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A unit group name such as `mass`, `length` or `pixel` can be used as a type in every module that references the library that declares it, not only in the declaring document.

## Motivation

Before this change, a unit group was only usable in the file that declared it, so libraries could not offer their unit groups as parameter or return types.

## Example Usage

```sc
import Socordia.Base.Units;

func distance(d: length) -> length {
    return d;
}

let m: mass = 5<kg>;
```

## Definition

No new syntax. A unit group name is a type name in every visible module.

## Behavior

- The unit group name resolves to the base unit of the group.
- Lookup checks the types of the current compilation first, then the referenced ones.
- `--no-default-imports` hides the unit group names along with the units.
- Two groups with the same name in different modules are not distinguished yet.

## Alternatives

Require the declaring file to be imported. This leaves the library's own types incomplete for consumers.

## Impact

- Compatibility: names that were unknown in other modules now resolve.
- Compiler: `CollectUnitGroupsStage` records each group with its base unit, and the library attribute carries the group name.
- LSP: the group names are offered in other modules.
- Tests: `DefaultImportTests.BaseUnitGroupNames_AreUsableInAConsumer` and `NoDefaultImports_HidesBaseUnitGroupNames`.

## Open Questions

- How should groups with the same name from two libraries be disambiguated?
