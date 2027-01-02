# Named Arguments

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A call argument can name the parameter it binds to, written `name: expression`. Named arguments may appear in any order after the positional ones, and optional parameters may be left out.

## Motivation

Calls with several parameters of the same type are easy to get wrong. A name in the call makes the intent visible, and it works for imported .NET methods and constructors too.

## Example Usage

```sc
connect(host: server, timeout: 5<s>);
connect(server, timeout: 5<s>);
```

## Definition

```sc
<call>(<positional arguments>, <name>: <expression>, ...)
```

## Behavior

- Positional arguments must come before named arguments.
- Named arguments may be reordered among themselves.
- Optional parameters may be omitted, including gaps before a supplied argument and optional parameters declared before required ones.
- Names are mapped to parameters per overload first, then the existing rules check types, conversions and generic inference.
- Expressions are evaluated once, in source order, even when reordered.
- For a `params` parameter, a named argument stands for the whole array.
- Works for free functions, instance and static members, constructors, primary constructor calls, delegate calls, and imported .NET methods and constructors. Imported parameter names and optional C# parameter defaults are available.
- Diagnostics are `No parameter named '<name>'`, `Parameter '<name>' is already given`, `A positional argument cannot follow a named argument`, `Too many arguments for this function`, `Missing required argument '<name>'` and `The function does not provide parameter names`.
- Completion offers only free names that fit the candidate set and filters them by prefix. Signature help selects an overload fitting the named arguments and marks the current or next free parameter.

## Alternatives

Builder-style calls. These need extra types and are more verbose.

## Impact

- Compiler: `NamedArgumentBinder` maps arguments per overload before the existing overload resolution.
- LSP: parameter names are offered in completion and signature help; completion filters free parameter names and signature help picks an overload that fits the named arguments.
- Tests: `NamedArgumentTests` covers argument-based overload choice, reordered arguments with side effects, gaps, `params`, generic inference, constructors and instance methods, imported .NET members, and an optional parameter from a C# assembly. LSP: `NamedArgumentCompletionTests` and `SignatureHelpTests`.

## Open Questions

- None.
