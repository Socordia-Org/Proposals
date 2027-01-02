# Option Pattern Shortcut

Status: Rejected\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-30

## Summary

Reading an `Option<T>` takes two steps today: check it with `IsSome()` and then read the value with `Unwrap()`. This
proposal makes one step possible, a pattern that tests the case and binds the value in the same condition, with a short
form for `Option` that does not need the case name.

## Motivation

The example library reads an option like this, which repeats the same pair of calls in every function that uses a lookup:

```sc
func titleOf(repo: IBookRepository, id: i32) -> string {
    let found = repo.FindById(id);
    if found.IsSome() {
        return found.Unwrap().Title;
    }
    return "nicht gefunden";
}
```

A binding in the condition already works for unions, and [Pattern Matching](../../1.0/control-flow/pattern-matching.md) describes it. It
does not yet cover the `Some` case of `Option` without the full type name, so the code still spells out `Some<Book>`.

## Example Usage

```sc
func titleOf(repo: IBookRepository, id: i32) -> string {
    let found = repo.FindById(id);
    if (found is Some<Book> book) {
        return book.Value.Title;
    }
    return "nicht gefunden";
}
```

The shortcut that this proposal adds would be the same check without the type argument. The current compiler rejects
it with `Type 'Some' not found`, so this form is what the proposal asks for:

```sc
func titleOf(repo: IBookRepository, id: i32) -> string {
    if (repo.FindById(id) is Some book) {
        return book.Title;
    }
    return "nicht gefunden";
}
```

## Definition

```sc
// Pattern for an Option: the case name without type arguments, the binding gets the type T
<expression> is Some <name>
```

- `Some` without type arguments is inferred from the type of the expression, so `Option<Book>` gives `book` the type `Book`.
- The binding gives the value directly, so the `.Value` member is not needed.

## Behavior

- The binding is visible only inside the `if` branch, as for other `is` patterns.
- A `None` value makes the condition `false`, and no exception is thrown.
- A `match` over an `Option` with `case Some book:` binds the value the same way. It needs a `default:` arm or a case
  for `Unit`, because the compiler reports a missing case otherwise.

## Alternatives

- Keep `IsSome()` and `Unwrap()`. Works, but repeats the pair in every lookup.
- Use the `?` operator after `IsSome()`. Works in the library, but `?` throws `InvalidOperationException` on `None`, so the
  check has to stay in place.
- A `Deconstruct` method on `Option`, so that `let Some(book) = found;` works. This was not chosen for now, because a
  `let` that can fail is a different construct from a pattern test. Left for a later decision.
- The form `if found book { ... }` without `is`. Not supported by the parser today (`Expected ';'`).

## Impact

- Compatibility: existing `IsSome()` and `Unwrap()` calls keep working.
- Compiler: the pattern checker needs to recognise `Some` as a case of `Option` without type arguments, and infer the type.
- LSP: the completion of the binding's type and the hover text must follow the inferred type.
- SDK: no change.
- Tests needed: an `is` test on `Option` with a `Some` and a `None` value, a `match` test with `default:`, and a check that
  an unbound `Some` does not compile.

## Open Questions

- Should the short form `Some book` be allowed, or is `Some<Book> book` required? The short form needs type inference
  from the expression, which the compiler does at the call site.
- Should `Option` also get a `Deconstruct` method, so that `let Some(book) = found;` works, and how does that interact with
  `let` statements that can fail?
- Does the same form work for `Result<T, E>` with `Ok` and `Err` cases? Not checked.
