# Exceptions

Status: In Progress\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-18

## Summary

`throw` accepts any value whose type derives from `System.Exception`, and `try` with `catch (name: Type)` and `finally` handles it. A string is no longer wrapped; the message is written with the constructor.

## Motivation

Before, `throw` accepted only a string and wrapped it in a plain `System.Exception`, so no other exception type could be thrown. `catch (e: Exception)` did not bind `e`, and `try` was compiled as an ordinary block, so a `catch` never ran and a `return` inside a `try` failed IR verification.

## Example Usage

```sc
import System;

public class AppError : Exception {
}

func parse(text: string) -> i32 {
    try {
        if (text == "") {
            throw ArgumentException::new("empty");
        }

        throw AppError::new();
    } catch (e: ArgumentException) {
        return -1;
    } catch (e: Exception) {
        return -2;
    } finally {
        print("done");
    }
}
```

## Definition

```sc
throw <expression>;

try { <body> }
catch (<name>: <exception type>) { <handler> }
catch (<name>: <exception type>) { <handler> }
finally { <cleanup> }
```

## Behavior

- `throw` takes a value of `System.Exception` or of a type that derives from it, from the runtime or from the program. Anything else is an error: `Only a type that derives from System.Exception can be thrown, not '<type>'`. This includes strings; `throw "text"` is no longer valid, write `throw Exception::new("text")`.
- A `catch` clause names an exception type and a variable. The variable has that type and is visible in the handler only.
- A clause catches its type and every type derived from it. Clauses are checked in source order and the first match runs, so a base type before a derived one hides the derived clause.
- A clause with a type that does not derive from `System.Exception` is an error (`Only a type that derives from System.Exception can be caught`), and so is an unknown type name.
- An exception that no clause fits leaves the function.
- A `finally` block runs when the body ends normally, when a handler ends, when a clause returns, and when an exception leaves the statement.
- A `try` needs at least one `catch` or a `finally` block.
- A `return`, `break` or `continue` inside the body or a handler leaves the protected regions and runs the `finally` blocks on its way out. A returned value is stored first, so the result of the function does not change.
- A `return` inside a `finally` block is not supported yet.
- `try` statements can be nested.

## Alternatives

- **Keep wrapping a string.** It hides the exception type and invites strings as a way to signal errors. The explicit constructor is no longer.
- **Catch any value.** The runtime can only catch objects of exception types, so a `catch (e: string)` has no meaning.

## Impact

- Compatibility: `throw "text"` and `catch (e: string)` stop compiling. Both never worked end to end, because no handler existed, so no running program changes. The `assert` macro of `Socordia.Base` now throws `System.Exception::new(message)`.
- Compiler: `ThrowStatementListener` checks the type. `TryStatementListener` and `TryState` build the protected regions with `GuardInst`, `LeaveInst` and `ResumeInst`. `ReturnStatementListener`, `BreakListener` and `ContinueListener` route their jumps through `TryState`, and `LoopBranches` remembers how many `try` statements were open when the loop began. `BodyCompilation.IsTerminated` knows `leave` and `resume`.
- LSP: completion for exception types after `catch (name: `. Not implemented.
- Tests: `ExtensionMethodTests` (fixture `exceptions`) covers typed throws, catch order, the catch variable, `finally` with and without `catch`, `return`, `break` and `continue` in the body and in a handler, an uncaught exception, nested statements and the rejected values.

## Open Questions

- Should `catch` without a type, or a bare `throw;` that rethrows the current exception, exist? `throw;` is not parsed today.
- Should `catch-with-when-filter` build on the same regions? See [catch-with-when-filter](./catch-with-when-filter.md).
- Should a `finally` block be allowed to `return`? It fails IR verification today, and C# rejects it.
