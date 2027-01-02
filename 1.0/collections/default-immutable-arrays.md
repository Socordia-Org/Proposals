# Default Immutable Arrays

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

`T[]` is an immutable array, `System.Collections.Immutable.ImmutableArray<T>`. An array whose items can be changed is written `mut T[]` and is a runtime array (`T[]` of the CLR).

## Motivation

A runtime array is mutable by default, so any function that receives one can change its items. A value that is only read should not be able to change. Making the immutable form the default states that in the type, and the mutable form is written where it is needed.

## Example Usage

```sc
let primes: i32[] = [2, 3, 5, 8, 11, 13];
let mut counts: mut i32[] = [0, 0, 0];

counts[1] = 7;     // allowed
primes[3] = 7;     // error: declare the array as 'mut i32[]' to make it mutable
```

## Definition

```ebnf
<array_type>         ::= <typename> "[" "]"          // ImmutableArray<T>
<mutable_array_type> ::= "mut" <typename> "[" "]"   // T[] of the CLR
<multidim_type>      ::= <typename> "[" "," + "]"   // T[,] of the CLR
```

## Behavior

- `T[]` binds to `ImmutableArray<T>`. Its items cannot be written.
- `mut T[]` binds to the runtime array `T[]` of the CLR. Its items can be written.
- Writing an item of an immutable array is an error. The message names `mut T[]`.
- A collection expression takes the type the target expects: `[1, 2]` is immutable where `i32[]` is expected, and mutable where `mut i32[]` is expected.
- `T[n]` creates an array of `n` zeroed elements; its type follows the written form.
- `mut` is valid only on single-dimensional arrays. On `mut T[,]` or on a non-array type it is an error.
- Multidimensional arrays `T[,]` are unchanged and stay CLR arrays.
- `params` parameters stay CLR arrays, because the `ParamArrayAttribute` requires one.
- `Length`, indexing and `for` work the same on both forms.
- Standard tags `empty` and `not_empty` check the length of either form.
- In signature labels and tooltips, a CLR array is shown as `mut T[]`.

## Alternatives

- Keep `T[]` as the runtime array and add an immutable type under another name. This leaves the common form mutable and does not match the intent of the type.
- Make every array immutable and remove mutation. This would also remove writes that must stay possible, such as filling a buffer.

## Impact

- Compatibility: code that writes into a `T[]` must declare `mut T[]`. This is a breaking change for 1.0 code that mutates arrays.
- Compiler: `ArrayTypeName.IsMutable`, `TypeNameParser`, `TypeNameBinder`, `ConversionRules`, `TypeBridge`, code generation in `Utils.Values`, tag checks in `TagChecks` and `TagRules`.
- LSP: tooltips and signature labels show `mut T[]` for CLR arrays.
- SDK: library signatures that expose a CLR array show `mut T[]`.
- Base library: `Packable` copies bytes into a `mut u8[]` for `BinaryWriter` and `MemoryStream`; `Collection.Put` requires a `mut` field.
- Tests: `SpreadCollectionTests`, `CollectionInitializerTests`, `TypeBridgeTests`, `PackableMixinTests`, `MutabilityTests`, `IndexerTests`, `TypeTagTests`, and the LSP `SignatureHelpTests`.

## Open Questions

- Resolved: a copy function `CopyToMutable` is part of Socordia.Base. It copies an immutable array into a mutable array, so the copy can be written.
