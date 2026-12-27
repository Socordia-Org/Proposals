# Standard Allocators

Status: Rejected\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-27

## Decision

Rejected on 2026-12-27. Socordia will not provide standard allocators in `Socordia.Base`. Low-level allocation stays with .NET/native interop or separate packages. The feature is removed from the roadmap.

## Summary

Provide standard allocator helpers in `Socordia.Base`: an arena, native individual allocations and a fixed memory budget.

## Motivation

Low-level code and parsers need predictable memory lifetimes without each project writing its own native allocation wrapper. Standard allocators make ownership and limits explicit.

## Example Usage

```sc
let arena = ArenaAllocator::new(1<MiB>);
let buffer = arena.Allocate(128<bytes>);
arena.Reset();
```

## Definition

```sc
public class ArenaAllocator implements <Allocator> { ... }
public class <NativeAllocation> { ... }
public class FixedBudgetAllocator { ... }
```

## Behavior

- An arena allocates sequentially, tracks ownership and releases all allocations together on reset or dispose.
- Native individual allocations expose explicit allocate/free semantics and cannot be freed twice.
- A fixed budget rejects allocations that would exceed its configured limit with a documented failure result.
- Allocation failures are reported without undefined behavior and without leaking previously allocated blocks.
- Allocators expose size/usage queries and are tested for alignment and lifetime rules.
- The types use existing unit-of-measure annotations for byte sizes where available.

## Alternatives

Only use `System.Buffers`/native interop directly, or keep allocators in a separate package. Base provides a small common contract while advanced scenarios can still use .NET APIs.

## Impact

- Standard Library: allocator types, contracts and docs.
- Runtime: native memory interop and safe cleanup.
- Tests: allocation, reset, double-free detection, budget overflow and alignment.

## Open Questions

- Which allocation interface should all allocators implement?
- Should allocators be thread-safe by default?
