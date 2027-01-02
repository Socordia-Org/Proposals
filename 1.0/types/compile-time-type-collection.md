# Compile-Time Type Collection

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-17

## Summary

A built-in expression collects the types of the compilation that carry a marker attribute, and optionally satisfy further conditions, into an array. The array is allocated at compile time from the types that were found, so no reflection runs at run time.

## Motivation

Many programs keep a list of their own types: commands, handlers, serializers, test cases. Today the list is written by hand and kept in sync manually. Forgetting to add a new type is a silent error.

Reflection can find the types at run time, but it needs `Assembly.GetTypes()`, it is slower, and it does not work where reflection is restricted.

Socordia already collects declarations by attribute: the methods marked `@ModuleInitializer` are gathered in declaration order into `Driver.ModuleInitializers`. This proposal extends that mechanism to types and makes the result usable in code.

## Example Usage

```sc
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

func allCommands() -> Type[]
{
    return #typesWithAttribute(Command);
}

func commandsOfNamespace() -> Type[]
{
    return #typesWithAttribute(Command, inNamespace: "App.Commands");
}

// Only the commands whose marker is written as @Command("build").
func buildCommands() -> Type[]
{
    return #typesWithAttribute(Command, arg: "build");
}

// Only the commands for which the predicate returns true.
func enabledCommands() -> Type[]
{
    return #typesWithAttribute(Command, where: isEnabled);
}
```

## Definition

```ebnf
#typesWithAttribute(<attribute>)
#typesWithAttribute(<attribute>, <condition>, ...)

<attribute>  ::= the name of a marker attribute, written without `@`, or qualified as `<namespace>.<name>`
<condition>   ::= implements: <interface>
                | derives: <class>
                | inNamespace: "<namespace>"
                | arg: <constant>
                | where: <function>
                | references: true | false
```

The result is always a `Type[]`, with `System.Type` as the only element type. An array without `mut` is immutable, so `Type[]` is the immutable form. The caller cannot name another element type. The array is immutable: the caller cannot add, remove or replace an entry, so the list of types is fixed once it is built. A caller that needs instances creates them from the `Type` entries, for example with an activator.

## Behavior

- The attribute names a marker: a type that has `@<attribute>` in its declaration.
- The search covers the types of the current compilation. Each condition narrows the result, and all conditions must hold.
- Referenced assemblies are searched only when the call says so, with the condition `references: true`. The choice is made per call, not for the whole assembly, so two calls in one compilation can differ. Without the condition, or with `references: false`, only the current compilation is searched. The default is `false`, so the result of a call does not depend on referenced assemblies unless it asks for them. A type of a referenced assembly is collected when its metadata carries the marker attribute, and it is placed after the types of the current compilation, in the order the references are listed.
- The order is declaration order across the files of the compilation, as for `@ModuleInitializer`. The order is therefore deterministic.
- An empty result is a `Type[]` of length zero, not an error.
- Generic types are collected only when they are closed, so an open generic declaration is skipped.
- Abstract types and interfaces are collected only when the attribute says so, to avoid creating instances of them by accident. Defaults are not guessed: the result contains only what the marker names.
- Diagnostics:
  - An attribute that no declaration uses gives a warning at the call, because the result will always be empty.
  - A condition that names a type that does not exist is an error at that condition.
  - Using the expression outside a value position, for example as a statement, is an error.
  - An attribute name that is declared in more than one namespace of the compilation is an error at the name. The error lists the namespaces, and a qualified name `<namespace>.<name>` selects one of them.
- Marker argument filter (`arg: <constant>`): a type matches when its marker's first positional argument folds to the same constant, using the same folding as attribute arguments. A marker without a positional argument does not match. A constant that does not fold is an error at the condition.
- Planned, not in this version: custom predicate (`where: <function>`). The function has the signature `(Type) -> bool` and is compiled in the same compilation. A type is collected when the function returns `true` for it. The function must be a free function of the compilation; a function that is not declared, or whose signature differs, is an error at the condition.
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
  - Read the `references` condition per call. With `references: true`, the types of referenced assemblies that carry the marker are read from their metadata. Without it, the call searches only the current compilation.
- **LSP:**
  - Completion of marker names inside `#typesWithAttribute(...)`.
  - Find references and rename of the attribute name, so renaming a marker updates the uses and the declarations.
  - Hover on the macro shows the collected types as a list.
- **SDK:** None.
- **Tests:**
  - Two marked types produce an array of two in declaration order.
  - An unmarked type is not collected.
  - Each condition narrows the result, and an unknown interface is an error.
  - An open generic type is skipped.
  - The result is empty when no type is marked, and the warning is reported.
  - A marked type in a second file is collected, to check the cross-file order.
  - `arg: <constant>` collects only the types whose marker's first argument is that constant, and a marker without an argument is not collected.
  - An attribute name declared in two namespaces is an error, and the qualified name `<namespace>.<name>` resolves it.
  - Without `references: true`, a marked type of a referenced assembly is not collected; with it, the type is collected after the types of the current compilation.
  - Two calls in one compilation, one with `references: true` and one without, return different results.

## Open Questions

- Decided: the element type is always `System.Type`. The caller cannot choose another element type, so the array is never `ICommand[]`. Creating instances is left to the caller.
- Decided: types of referenced assemblies are collected only when the call passes `references: true`, see Behavior. The marker is read from the metadata of the referenced assembly, which needs the attribute to be emitted there.
- Decided: a custom predicate (`where: <function>`) is planned as a later step, not part of the first implementation. See Behavior.
- Decided: the result is a `Type[]`, which is immutable by default, so it is fixed and cannot be extended by the caller. A growable list is not part of this proposal.
- How does the expression interact with incremental builds and the LSP, which recompiles one document at a time?
