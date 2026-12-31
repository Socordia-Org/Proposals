# MemberNames Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Add a BaseLib mixin that exposes the names of selected fields as generated string constants, without runtime reflection.

## Motivation

An export module can reuse the same field names for headers and diagnostics without duplicating string literals. Selecting those fields by name lets a stale selection be diagnosed at compile time.

## Example Usage

```sc
// Proposed syntax and generated access path.
class Product includes MemberNames(Name, Price) {
    let Name: string;
    let Price: decimal;
}

let header = Product.MemberNames.Price; // "Price"
```

### Additional Example

Use generated identifiers as column labels without duplicating field names in string literals.

```sc
let headers = [Product.MemberNames.Name, Product.MemberNames.Price];
```

## Definition

```sc
class <type> includes MemberNames(<field>, ...) { ... }
// Proposed generated group: <type>.MemberNames.<field>
// Each generated member is a string constant.
```

## Behavior

- Generate one constant per explicitly selected instance field declared on the including type. The constant value is the declared identifier, preserving case.
- Resolve selections during compilation. Diagnose unknown fields, duplicate selections, and collisions with an existing generated-group name rather than silently replacing a member.
- Do not read field values or expose unselected fields. The constants are not stable serialization keys: renaming a field changes the generated name and value after recompilation.

## Alternatives

- Use `#nameof` at each use site when only an individual name is needed.
- Write constants manually when external names must remain stable across field renames.

## Impact

- BaseLib: opt-in mixin; existing types and naming behavior are unchanged.
- Compiler and LSP: verify ordered or variadic field selection support, nested constant generation, rename behavior, and completion. No SDK setting is proposed.
- Tests: selected names preserve case; unknown and duplicate selections are diagnosed; collisions do not silently replace existing members.

## Open Questions

- Can current mixin arguments express a list of selected fields without new syntax?
- Should a later version support properties or provide an ordered list of the selected names?
- es sollten alle membersnames verwendet werden - man könnte ja einen optionalen filter anwenden als mixin argument
