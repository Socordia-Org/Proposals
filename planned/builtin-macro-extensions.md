# Built-In Macro Extensions

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

Extends the existing built-in macros: an `else` form for `#guard`, general assignable expressions for `#swap`, a compiler diagnostic for `#todo`, and a `#dbg` that returns the value of any type.

## Motivation

The current forms cover only the simplest case. `#swap` only accepts `i32`, `#todo` only expands to a message, and `#dbg` only returns `i32`, so they cannot be used on real code.

## Example Usage

```sc
#guard(ready) {
    start();
} else {
    wait();
}

#swap(arr[i()], arr[j()]);      // index expression evaluated once

func load() -> i32 {
    #todo("implement the loader");
}

let width = #dbg(size.Width);   // prints the source and value, returns the value
```

## Definition

```sc
#guard(<condition>) <block> [else <block>]
#swap(<assignable>, <assignable>)
#todo("<message>")
#dbg(<expression>)
```

## Behavior

- `#guard` takes an optional `else` block, which runs when the condition is false.
- `#swap` accepts any assignable expression, and an index expression such as `arr[i()]` is evaluated only once.
- `#todo` raises a compiler diagnostic with the message, so an unfinished branch is reported at build time.
- `#dbg` prints the source text and the value of its argument, and returns the value once, for any type.

## Alternatives

Keep the current forms and add new macros. This splits the built-in set and does not fix the cases that already exist.

## Impact

- Compiler: each change is a rewrite inside the built-in macro table.
- LSP: the new `else` form appears in completion; `#todo` shows its diagnostic.
- Tests: each form with an accepted and a rejected argument, and single evaluation of arguments with side effects.

## Open Questions

- Should `#todo` be an error or a warning by default?
- Should `#guard` allow `else if` chains?
- How is `#dbg` output directed in a release build?
