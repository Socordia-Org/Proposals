# ExpandoObject Support

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Support `System.Dynamic.ExpandoObject` through a typed runtime helper, and investigate whether dynamic member read/write syntax should be added later.

## Motivation

Socordia has no dynamic binding, so working with COM-like or JSON-shaped `ExpandoObject` values from C# APIs requires manual dictionary casts. Basic support makes dynamic objects usable without opening the full dynamic-dispatch surface immediately.

## Example Usage

```sc
let bag = Expando::new();
bag.Set("name", "Ada");
bag.Set("count", 3);
let name: string? = bag.Get<string>("name");
bag.Remove("count");
```

## Definition

```sc
public class <Expando> {
    public func Set(<member>: string, <value>: <T>);
    public func Get<T>(<member>: string): T?;
    public func Remove(<member>: string): bool;
}
```

## Behavior

- The helper wraps a real `System.Dynamic.ExpandoObject`; the underlying object is passed unchanged to C# APIs.
- Member names are strings and values are stored without implicit conversion; reading with the wrong type reports a clear error.
- Missing members return `none`/failure according to the chosen API rather than throwing implicitly.
- Enumerating members exposes insertion order like `ExpandoObject`.
- Dynamic member syntax such as `bag.name` is not added by this proposal; it is an open question for a separate language feature.
- Interop from C# sees the expected dynamic dictionary shape.

## Alternatives

Require manual casts to `IDictionary<string, object?>` or add full dynamic binding in the language. A small helper solves the common interop case while keeping the type system explicit.

## Impact

- Standard Library/runtime: expando helper and docs.
- Compiler: no new dynamic binding in the first version.
- Tests: round-trip values, missing members, wrong types, C# interop and enumeration order.

## Open Questions

- Should dynamic member syntax be proposed separately, and how would typo checking work?
- Should `Get<T>` throw or return a result type for wrong types?
