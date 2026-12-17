# Compile-Time Type Collection

Status: Draft
Area: Language
Author: Socordia Maintainers
Date: 2026-12-17

## Summary

A built-in expression collects the types of the compilation that carry a marker annotation, and optionally satisfy further conditions, into an array. The array is allocated at compile time from the types that were found, so no reflection runs at run time.

## Motivation

Many programs keep a list of their own types: commands, handlers, serializers, test cases. Today the list is written by hand and kept in sync manually. Forgetting to add a new type is a silent error.

Reflection can find the types at run time, but it needs `Assembly.GetTypes()`, it is slower, and it does not work where reflection is restricted.

Socordia already collects declarations by annotation: the methods marked `@ModuleInitializer` are gathered in declaration order into `Driver.ModuleInitializers`. This proposal extends that mechanism to types and makes the result usable in code.

## Example Usage

```
@Command
public struct Hello implements ICommand
{
    // ...
}

@Command
public struct Bye implements ICommand
{
    // ...
}

// A struct without the marker is not collected.
public struct Helper
{
}

func allCommands() -> ICommand-type[]
{
    return #typesAnnotatedWith(Command);
}

func commandsOfNamespace() -> Type[]
{
    return #typesAnnotatedWith(Command, inNamespace: "App.Commands");
}
```

## Definition

```
#typesAnnotatedWith(<annotation>)
#typesAnnotatedWith(<annotation>, <condition>, ...)

<annotation>  ::= the name of a marker annotation, written without `@`
<condition>   ::= implements: <interface>
                | derives: <class>
                | inNamespace: "<namespace>"
```

The result is an array whose element type is `System.Type`. A collected entry is a value of that type, so it can be passed to any API that takes a `Type`.

## Behavior

- The annotation names a marker: a type that has `@<annotation>` in its declaration.
- The search covers the types of the current compilation. Each condition narrows the result, and all conditions must hold.
- The order is declaration order across the files of the compilation, as for `@ModuleInitializer`. The order is therefore deterministic.
- An empty result is an array of length zero, not an error.
- Generic types are collected only when they are closed, so an open generic declaration is skipped.
- Abstract types and interfaces are collected only when the annotation says so, to avoid creating instances of them by accident. Defaults are not guessed: the result contains only what the marker names.
- Diagnostics:
  - An annotation that no declaration uses gives a warning at the call, because the result will always be empty.
  - A condition that names a type that does not exist is an error at that condition.
  - Using the expression outside a value position, for example as a statement, is an error.
- The expression is evaluated during compilation, so a change to a marked type changes the array on the next build.

## Alternatives

- **Runtime reflection** (`Assembly.GetTypes()` with a filter). This is simple, but it runs at run time, needs the attribute to be read through reflection, and cannot be checked by the compiler.
- **A hand-written list.** Explicit and easy to read, but the list drifts from the code and the compiler cannot warn about a missing entry.
- **A source generator style mixin** that writes the list into the type. More general, but it needs an extra pass and a new kind of output.
- **Only the marker, no conditions.** Smaller to implement. The conditions are added here because a marker alone cannot express "a command that implements `ICommand`".

## Impact

- **Compatibility:** Adds a new `#` macro name. No existing code changes meaning.
- **Compiler:**
  - Collect marked types into a list during declaration collection, as `Driver.ModuleInitializers` already does.
  - Evaluate the macro in value position, and build the array with the existing array-literal allocation.
  - Check the conditions against the collected types, reporting unknown names at the condition.
- **LSP:**
  - Completion of marker names inside `#typesAnnotatedWith(...)`.
  - Find references and rename of the annotation name, so renaming a marker updates the uses and the declarations.
  - Hover on the macro shows the collected types as a list.
- **SDK:** None.
- **Tests:**
  - Two marked types produce an array of two in declaration order.
  - An unmarked type is not collected.
  - Each condition narrows the result, and an unknown interface is an error.
  - An open generic type is skipped.
  - The result is empty when no type is marked, and the warning is reported.
  - A marked type in a second file is collected, to check the cross-file order.

## Open Questions

- Should the element type be `System.Type`, or should the caller name the element type, so the array is `ICommand[]` and each entry is instantiated?
- Should types of referenced assemblies be collected, when their metadata carries the marker? This needs the same marker to be readable from a referenced assembly.
- Should a condition that is not in the list above, such as a custom predicate, be allowed in version 1?
- Should the array be a fixed array or a list that the caller can extend?
- How does the expression interact with incremental builds and the LSP, which recompiles one document at a time?
