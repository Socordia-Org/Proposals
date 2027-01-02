# Resilient Parsing and Language Server

Status: Implemented\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

Make the parser, the expanders and the language server survive any input, including syntax they do not know yet. Bad input must produce a diagnostic, never a hang, unbounded memory growth or a crash.

## Motivation

- A language server built before variadic mixin parameters grew to about 19 GB on `mixin Visitor<...TNode>`. The parser accepted a type parameter with an empty name, and `MixinFragmenter` then matched it with length zero forever ([VSCode-Extension#19](https://github.com/Socordia-Org/VSCode-Extension/issues/19)).
- The current code still hangs on `mixin V<..T> for interface { }`, `mixin V<1> for interface { func f(); }` and `mixin V< for class { func f() { } }`.
- 1000 nested parentheses overflow the stack and end the server process. `catch` cannot handle this.
- The server parses synchronously while holding the document lock, without cancellation or a time limit, so one hang blocks all further document changes.
- The server also parses mixin and macro sources of referenced libraries. A library newer than the server can therefore reach an old parser. This risk has not been reproduced.

Fixing each loop on its own does not protect against the next language feature.

## Example Usage

```sc
// Unknown or mistyped syntax: one diagnostic, the mixin is not expanded,
// and the rest of the file keeps working.
mixin Visitor<..TNode> for interface
{
    $types { func Visit(node: $value); }
}

func main() { }

// Too deeply nested: a diagnostic instead of a stack overflow.
func deep() { let x = ((((((((((/* ... */ 1 /* ... */)))))))))); }
```

## Definition

```sc
// No new syntax. The parser gets limits and a single failure boundary.
ParseOptions
{
    TokenBudget: <steps per token>             // 1000
    MaxDepth: <nesting levels>                 // 256; the existing sources need less than 16
    MaxExpansionSize: <generated characters>   // 8,000,000
    CancellationToken: <token>
}

// Never throws. An aborted parse returns the partial tree and a diagnostic.
Parse(document: <TextFile>, options: <ParseOptions>) -> <CompilationUnit>
```

## Behavior

Guarantees for every input:

- Parsing and expansion end with bounded time and memory.
- No input terminates the process.
- A failure stays limited to one declaration, file or library.

Parser and expanders:

- The token iterator counts steps. Exceeding a budget proportional to the token count aborts the parse.
- Every character scanner (lexer, mixin fragmenter, mixin logic) must advance its index in each round. Otherwise it aborts.
- Expressions, statements, type names and patterns share a depth limit, backed by a runtime stack check. Expanders and tree visitors are protected too.
- Mixin and macro expansion has a total size limit in addition to the depth limit.
- A failed `Match` never creates a declaration with an empty name.
- Members and statements recover from errors the same way top-level declarations do.
- A mixin or macro with parse errors is not expanded.
- Unknown `$` directives are reported.
- Aborts and internal errors become diagnostics. The build still fails.

Language server:

- All parse calls go through one guarded function.
- Each file has a time budget (starting value: 2 seconds).
- Library sources are parsed one by one. A failing source is skipped, remembered by content hash and reported once.
- The process has a heap limit (starting value: 2 GB).
- A watchdog ends the process if a parse exceeds 30 seconds. It records the file first, and the restarted server skips it, so there is no crash loop.
- The server logs its compiler version and warns when a project uses a newer Socordia SDK.

## Alternatives

- **Fix only the known loops:** necessary as a first step, but the next feature can reintroduce the same class of bug.
- **Parse in a separate process:** the strongest isolation, but the syntax tree would have to cross the process boundary. Reconsider if crashes remain after the limits are in place.
- **Timeout on a worker thread only:** .NET cannot abort a thread, so a hung parse would keep running and allocating.
- **Memory limit only:** stops the growth but does not prevent hangs or stack overflows.

## Impact

- Compatibility: valid code is unaffected if the limits are high enough. Extremely deep or large code is newly rejected with a diagnostic.
- Compiler: limits, recovery and the failure boundary. Error messages for invalid code may change.
- LSP: guarded parsing, library isolation, watchdog and version warning.
- SDK: no changes.
- CI: the extension must also build and test against the compiler's `main` branch on a schedule, not only when the extension changes.
- Tests:
  - Regression tests for the inputs listed under Motivation.
  - Seeded fuzzing over all `.scs` files: prefixes, and deleted, duplicated, swapped, replaced and unknown tokens. It runs the parser and the expanders.
  - Deep nesting tests.
  - A server test showing that requests are still answered after a broken file or library.
  - A hang timeout in CI.
  - Every new language feature adds a `.scs` fixture and is thereby fuzzed.

Suggested order, one pull request each:

1. Fix the known hang and release a new server.
2. Parser limits together with the fuzz tests.
3. Language server isolation.
4. Error recovery.
5. Version warning and scheduled CI.

## Open Questions

- The heap limit raises `OutOfMemoryException`, which a parse turns into a diagnostic. Whether the server stays usable
  after that, or should restart, is not verified.
- Should a failed `Match` stop consuming `{`, `}`, `)` and `;`? This improves recovery but changes existing error
  messages. It is unchanged for now.
