# Extension Methods

Status: Accepted
Area: Language
Author: Socordia Maintainers
Date: 2026-12-18

## Summary

An `implement` block on a type from another assembly adds extension methods: static methods that take the value as their first parameter. They are called like members, found by operator resolution, `for` loops and deconstruction, and are visible to C# as ordinary extension methods.

## Motivation

A type from another assembly cannot get new members, because its metadata is closed. Today `implement System.String { ... }` compiles, but the method is not written to the output, so the call fails at runtime with `MissingMethodException`.

Extension methods close that gap and unlock the .NET libraries that are built on them:

- LINQ (`list.Select(...)`, `numbers.Sum()`) is a set of extension methods on `IEnumerable<T>`.
- The tuples of the runtime have no `Deconstruct`, so `let (a, b) = pair();` fails with "'ValueTuple`2' has no Deconstruct".
- A foreign type cannot be used with an operator or in a `for` loop unless the caller can add the missing member.

## Example Usage

```
import System;
import System.Linq;

implement System.String {
    func Shout() -> string {
        return self.ToUpper();
    }
}

// A name in the type arguments that is not a type is a type parameter of the method.
implement System.ValueTuple<A, B> {
    func Swap() -> (B, A) {
        return (self.Item2, self.Item1);
    }
}

implement System.Text.StringBuilder {
    operator func add(lhs: StringBuilder, rhs: string) -> StringBuilder {
        return lhs.Append(rhs);
    }

    func GetEnumerator() -> IEnumerator<char> {
        return self.ToString().GetEnumerator();
    }
}

func main() {
    let loud = "hello".Shout();
    let flipped = (1, 20).Swap();
    let total = numbers.Where((x: i32) => x > 2).Sum();

    let builder = StringBuilder::new();
    let text = builder + "ab" + "cd";

    for c in builder { }

    let (a, b) = pair();
}
```

## Definition

```
implement <ForeignType>[<A, B, ...>] {
    func <name>[<T, ...>](<parameters>) -> <type> { <body> }
    operator func <operator name>(<operands>) -> <type> { <body> }
}
```

For each function the compiler emits a static method in a holder class of the current assembly:

```
public static abstract sealed class <Type><Arity>Extensions   // [Extension]
{
    [Extension] public static <return> <name><A, B, ..., T, ...>(<ForeignType><A, B, ...> self, <parameters>);
}
```

- The holder is named after the target and its arity (`StringExtensions`, `ValueTuple2Extensions`) and lives in the namespace of the document. There is one holder per target and namespace.
- The type parameters written in the target come first, followed by those of the function.
- An `operator func` is emitted as a static `op_...` special-name method without `self`.

## Behavior

- An `implement` block on a type of the same assembly is unchanged: its members become methods of that type.
- An `implement` block on a type of another assembly emits extension methods. Only functions and operators are allowed; any other member is an error.
- `self` is the first parameter. For a struct it is a copy, so an extension cannot change the caller's value.
- The number of type arguments written in the target must match the target's arity. A written name that does not resolve to a type is a type parameter of the extension.
- Annotations, default values, `out`, `params` and generic constraints of the function are kept.
- Extension methods are found at these places, always after the normal lookup has found nothing:

| Place | Behavior |
| --- | --- |
| `value.Name(args)` | Used when the type has no instance member that accepts the arguments. The value is passed as the first argument. A pointer receiver is read first. Applies to arrays too. |
| Generic inference | Type parameters are inferred from the receiver and the other arguments. `List<T>`, other implementers and arrays bind against `IEnumerable<T>` and the other generic sequence interfaces. |
| `let (a, b) = value;` | Used when the type has no instance `Deconstruct` with that many `out` parameters. The value is passed by value, the names are the `out` arguments. |
| `for x in value` | Used when the type has no `GetEnumerator`. The collection is passed to the extension, and `MoveNext` and `Current` are found on the result. |
| Binary and unary operators | Used when the operand type declares no matching operator. Matches by exact operand types, so a primitive on the left works (`2 * vector`). Generic operators are not considered. |

- Extensions come from two sources: `implement` blocks of the current compilation, and static classes marked `[Extension]` in referenced assemblies, such as `System.Linq.Enumerable`. Only extensions in scope count (see the import rule above). Two applicable candidates that fit the arguments equally well are an error, `Ambiguous extension method`; the compilation is not preferred over a reference for that.
- An instance member always wins over an extension of the same name, as in C#.
- A static call `Type::Name(value)` finds an extension whose receiver is the type when the type has no static member of that name. The value is the first argument.
- `implement` on a primitive such as `i32` is allowed. Its holder is named after the primitive (`i32Extensions`).
- Not covered: compound-assignment overloads (`+=`), properties and indexers.
- Generic operators: an operator with type parameters binds them from its operands (`SpecializeForOperands`). The operands must match the parameters exactly, with no implicit conversion.
- Visibility of operators: an operator is filtered by import like an extension method, because the operation node is passed to the lookup (`TryGetOperatorAt`). Two operators that fit the same operands are an error, `Ambiguous operator`.
- Errors:
  - `'<Type>' takes <n> type argument(s)` when the written arguments do not match the target.
  - `Only functions can be added to a type of another assembly` for other members.
  - `No matching member '<name>' on '<Type>'` when neither the type nor any extension fits.

`Socordia.Base` adds `Deconstruct` for `System.ValueTuple` and `System.Tuple` with 2 to 8 elements (`Extensions/Tuples.scs`; the eighth is read through `Rest`), so `let (a, b) = pair;` works for the tuples of the runtime.

## Alternatives

- **A dedicated syntax**, such as `func Shout(self: string)` or an `extension` keyword. It would add a second way to extend a type. `implement` already names the target and keeps `self` consistent with members.
- **Write the method into the foreign type.** Not possible: the assembly is closed.
- **Pipeline operator only** (`value |> Shout()`). It does not help `for`, deconstruction or operators, and the LINQ chain would read differently from C#.
- **Scope extensions by `import` everywhere.** Chosen: an extension is in scope only when its namespace is imported, declared by the document, or a reference. This matches C#.

## Impact

- Compatibility:
  - Code that compiled an `implement` on a foreign type before did not work at runtime, so nothing valid changes.
  - The wording "becomes a method of the target type" in `1.0/member-functions-and-implement-blocks.md` is only true for types of the same assembly and should be updated.
  - Existing instance members keep priority, so no call changes meaning.
- Compiler:
  - `CollectImplementationsListener` emits the holder and the methods (`EmitExtensions`).
  - `ExtensionMethods` registers and finds extension methods and operators, and binds type parameters from the receiver.
  - `CallExpressionListener` falls back to extensions for instance calls, `DeconstructionListener` for `let (a, b) = ...`, `ForStatementListener` for `for`, `OperatorOverloadingHelpers.TryGetOperator` for operators.
  - `CreateSelf`, `TypeOf` and `StorageOf` read `self` as a parameter inside an extension body.
  - `ImplicitTypeCastTable` treats an array as `IEnumerable<T>` and the other generic sequence interfaces.
  - `Driver` hands the loaded references to the lookup.
- LSP: the extension methods of a foreign type appear in member completion of a receiver of that type, as methods (`MemberCompletion.ForeignTypeMembers` in the VSCode-Extension repository).
- SDK: no change. The emitted holder carries `ExtensionAttribute`, so C# consumers use the methods as extensions.
- Tests: `ExtensionMethodTests` and the fixtures `extension-methods`, `extension-methods-linq`, `extension-operators-enumerator` and `tuple-deconstruction` cover members, generic targets, LINQ on lists and arrays, operators, `for` and deconstruction. Also covered: generic operators, the import filter for operators, and ambiguity between two operators (`extension-operator-*` fixtures). Still needed: an extension from a referenced Socordia library, and the error cases of the definition.

## Open Questions

- Should operators be filtered by import too? Resolved: yes, the operation node is passed to the lookup.
- Should operators with generic targets be supported? Resolved: yes, the type parameters are bound from the operands.
- Should the LSP complete extension methods in member completion of the target type? Resolved: yes, in the VSCode-Extension repository.
- Should the holder get a name that the author can choose, for C# consumers that call it directly?
