# Named Arguments

Status: Accepted
Area: Language
Author: Socordia Maintainers
Date: 2026-12-16

## Summary

A call argument can name the parameter it binds to, written `name: expression`. Named arguments may appear in any order after the positional ones, and optional parameters may be left out.

## Motivation

Calls with several parameters of the same type are easy to get wrong. A name in the call makes the intent visible, and it works for imported .NET methods and constructors too.

## Example Usage

```
connect(host: server, timeout: 5<s>);
connect(server, timeout: 5<s>);
```

## Definition

```
<call>(<positional arguments>, <name>: <expression>, ...)
```

## Behavior

- Positional arguments must come before named arguments.
- Named arguments may be reordered among themselves.
- Optional parameters may be omitted.
- Names are mapped to parameters per overload first, then the existing rules check types, conversions and generic inference.
- Expressions are evaluated once, in source order, even when reordered.
- For a `params` parameter, a named argument stands for the whole array.
- Unknown names, a parameter bound twice, and a missing required argument are reported at the argument.
- Completion offers only free names that fit the candidate set.

## Alternatives

Builder-style calls. These need extra types and are more verbose.

## Impact

- Compiler: argument mapping per overload before the existing overload resolution.
- LSP: parameter names are offered in completion and signature help.
- Tests: overload choice by arguments, reordered arguments with side effects, optional parameters, and an optional parameter from a C# assembly.

## Open Questions

- Should positional arguments after named ones be allowed when their position is unambiguous, as in C#?


- A parameter left out before a supplied one is rejected for now. Passing its default value needs a constant of the parameter's type, which is not carried into the call yet.
- Named arguments for imported .NET methods need parameter names, which the method signature model does not carry yet.
