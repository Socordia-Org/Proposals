# Extension Methods

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-18

## Summary

An `implement` block on an enum or a type from another assembly adds extension members: functions become static methods that take the value as their first parameter, and properties become `get_` and `set_` extension methods. They are called like members, the functions are found by operator resolution, `for` loops and deconstruction, and the holder is visible to C# as ordinary extension methods.

## Motivation

A type from another assembly cannot get new members, because its metadata is closed. Today `implement System.String { ... }` compiles, but the method is not written to the output, so the call fails at runtime with `MissingMethodException`.

An enum has the same problem for a different reason: the runtime stores only its constants as fields, so methods and computed properties cannot live on the enum itself. An enum declared in the same compilation cannot receive methods either. Helpers such as `Color::Green.Next()` and computed properties such as `Color::Red.IsRed` need a holder class.

Extension members close that gap and unlock the .NET libraries that are built on them:

- LINQ (`list.Select(...)`, `numbers.Sum()`) is a set of extension methods on `IEnumerable<T>`.
- The tuples of the runtime have no `Deconstruct`, so `let (a, b) = pair();` fails with "'ValueTuple`2' has no Deconstruct".
- A foreign type cannot be used with an operator or in a `for` loop unless the caller can add the missing member.
- An enum cannot carry a helper function or a computed property of its own.

## Example Usage

```sc
import System;
import System.Linq;

enum Color {
    Red,
    Green,
    Blue
}

implement Color {
    func Next() -> Color {
        if self == Color::Red {
            return Color::Green;
        }
        if self == Color::Green {
            return Color::Blue;
        }
        return Color::Red;
    }

    prop IsRed: bool {
        get { return self == Color::Red; }
    }
}

implement System.DayOfWeek {
    func IsWeekend() -> bool {
        return self == DayOfWeek::Saturday || self == DayOfWeek::Sunday;
    }
}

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

    let green = Color::Green;
    let redAfterTwoSteps = green.Next().Next().IsRed;

    let sunday = DayOfWeek::Sunday;
    let weekend = sunday.IsWeekend();

    let builder = StringBuilder::new();
    let text = builder + "ab" + "cd";

    for c in builder { }

    let (a, b) = pair();
}
```

## Definition

```sc
implement <Target>[<A, B, ...>] {
    func <name>[<T, ...>](<parameters>) -> <type> { <body> }
    operator func <operator name>(<operands>) -> <type> { <body> }
    prop <name>: <type> {
        get { <body> }
        set { <body> }
    }
}
```

`<Target>` is an enum or a type from another assembly, including a primitive. For each function the compiler emits a static method in a holder class of the current assembly:

```csharp
public static abstract sealed class <Type><Arity>Extensions   // [Extension]
{
    [Extension] public static <return> <name><A, B, ..., T, ...>(<Target><A, B, ...> self, <parameters>);
    [Extension] public static <property type> get_<Name><A, B, ...>(<Target><A, B, ...> self);
    [Extension] public static void set_<Name><A, B, ...>(<Target><A, B, ...> self, <property type> value);
}
```

- The holder is named after the target and its arity (`StringExtensions`, `ColorExtensions`, `ValueTuple2Extensions`) and lives in the namespace of the document. There is one holder per target and namespace.
- The type parameters written in the target come first, followed by those of the function.
- An `operator func` is emitted as a static `op_...` special-name method without `self`.
- An accessor is emitted only when it is written. The property needs its type and at least one accessor with a body.

## Behavior

- An `implement` block on a type of the same assembly is unchanged: its members become methods of that type. An enum of the same assembly is the exception: its members use the extension holder too, because the runtime does not allow methods on an enum, and the enum type itself receives no methods.
- An `implement` block on a type of another assembly can add functions, operators and properties. Any other member is an error.
- A property of an extension block needs its type and at least one accessor with a body. Otherwise the error is `The property '<name>' needs accessors with a body: a type of another assembly has no field to store a value in`.
- The getter becomes `get_<Name>` and the setter becomes `set_<Name>`, each with the target value as the first parameter and the property type as the result or the `value` parameter. A member read falls back to `get_<Name>` when the type has no field or instance property getter. The setter is emitted as an extension method, but assigning `value.Name = x` does not fall back to it yet.
- `self` is the first parameter. For a struct it is a copy, so an extension cannot change the caller's value.
- The number of type arguments written in the target must match the target's arity. A written name that does not resolve to a type is a type parameter of the extension.
- Attributes, default values, `out`, `params` and generic constraints of the function are kept.
- Extension methods are found at these places, always after the normal lookup has found nothing:

| Place | Behavior |
| --- | --- |
| `value.Name(args)` | Used when the type has no instance member that accepts the arguments. The value is passed as the first argument. A pointer receiver is read first. Applies to arrays too. |
| `value.Name` (read) | Used when the type has no field or instance property getter with that name. The value is passed to the extension getter `get_Name`. |
| Generic inference | Type parameters are inferred from the receiver and the other arguments. `List<T>`, other implementers and arrays bind against `IEnumerable<T>` and the other generic sequence interfaces. |
| `let (a, b) = value;` | Used when the type has no instance `Deconstruct` with that many `out` parameters. The value is passed by value, the names are the `out` arguments. |
| `for x in value` | Used when the type has no `GetEnumerator`. The collection is passed to the extension, and `MoveNext` and `Current` are found on the result. |
| Binary and unary operators | Used when the operand type declares no matching operator. Matches by exact operand types, so a primitive on the left works (`2 * vector`). Generic operators are not considered. |

- Extensions come from two sources: `implement` blocks of the current compilation, and static classes marked `[Extension]` in referenced assemblies, such as `System.Linq.Enumerable`. Only extensions in scope count (see the import rule above). Two applicable candidates that fit the arguments equally well are an error, `Ambiguous extension method`; the compilation is not preferred over a reference for that.
- An instance member always wins over an extension of the same name, as in C#.
- A static call `Type::Name(value)` finds an extension whose receiver is the type when the type has no static member of that name. The value is the first argument.
- `implement` on a primitive such as `i32` is allowed. Its holder is named after the primitive (`i32Extensions`).
- Not covered: compound-assignment overloads (`+=`), indexers, and assignment to an extension property (`value.Name = x` does not find `set_Name` yet).
- Generic operators: an operator with type parameters binds them from its operands (`SpecializeForOperands`). The operands must match the parameters exactly, with no implicit conversion.
- Visibility of operators: an operator is filtered by import like an extension method, because the operation node is passed to the lookup (`TryGetOperatorAt`). Two operators that fit the same operands are an error, `Ambiguous operator`.
- Errors:
  - `'<Type>' takes <n> type argument(s)` when the written arguments do not match the target.
  - `Only functions and properties can be added to a type of another assembly` for other members.
  - `The property '<name>' needs accessors with a body: a type of another assembly has no field to store a value in` when an extension property has no type or no accessor with a body.
  - `No matching member '<name>' on '<Type>'` when neither the type nor any extension fits.

`Socordia.Base` provides the non-generic `Deconstruct` mixin in `Mixins/Deconstruct.scs`, which repeats over `$properties`. `Extensions/Tuples.scs` applies it with `includes Deconstruct` to `System.ValueTuple` and `System.Tuple` arities 2 to 7, so calling `Deconstruct` and `let (a, b) = pair;` work for the tuples of the runtime.

## Alternatives

- **A dedicated syntax**, such as `func Shout(self: string)` or an `extension` keyword. It would add a second way to extend a type. `implement` already names the target and keeps `self` consistent with members.
- **Write the method into the foreign type.** Not possible: the assembly is closed.
- **Pipeline operator only** (`value |> Shout()`). It does not help `for`, deconstruction or operators, and the LINQ chain would read differently from C#.
- **Scope extensions by `import` everywhere.** Chosen: an extension is in scope only when its namespace is imported, declared by the document, or a reference. This matches C#.

## Impact

- Compatibility:
  - Code that compiled an `implement` on a foreign type before did not work at runtime, so nothing valid changes.
  - An `implement` on an enum now emits a holder class instead of adding members to the enum type. Enums without an `implement` block are unchanged.
  - `1.0/member-functions-and-implement-blocks.md` describes the exception for enums and foreign types.
  - Existing instance members keep priority, so no call changes meaning.
- Compiler:
  - `CollectImplementationsListener` emits the holder and the members for types of another assembly, primitives and enums (`EmitExtensions`, `EmitExtensionProperty`).
  - `ExtensionMethods` registers and finds extension methods, operators and property accessors, and binds type parameters from the receiver.
  - `CallExpressionListener` falls back to extensions for instance calls, `DeconstructionListener` for `let (a, b) = ...`, `ForStatementListener` for `for`, `OperatorOverloadingHelpers.TryGetOperator` for operators, and `Utils.Values` for an extension property read.
  - `CreateSelf`, `TypeOf` and `StorageOf` read `self` as a parameter inside an extension body.
  - `ImplicitTypeCastTable` treats an array as `IEnumerable<T>` and the other generic sequence interfaces.
  - `Driver` hands the loaded references to the lookup.
- LSP: the extension methods and properties of a foreign type or enum appear in member completion of a receiver of that type (`MemberCompletion.ForeignTypeMembers` in the VSCode-Extension repository).
- SDK: no change. The emitted holder carries `ExtensionAttribute`, so C# consumers use the functions and property accessors as extensions.
- Tests: `ExtensionMethodTests` and the fixtures `extension-methods`, `extension-enum`, `extension-methods-linq`, `extension-operators-enumerator` and `tuple-deconstruction` cover members, enum extension members and property reads, generic targets, LINQ on lists and arrays, operators, `for` and deconstruction. Also covered: generic operators, the import filter for operators, ambiguity between two operators (`extension-operator-*` fixtures), the field error on a foreign type, and mixin kind errors on foreign types and enums. Still needed: an extension from a referenced Socordia library, and the remaining error cases of the definition.

## Open Questions

- Should operators be filtered by import too? Resolved: yes, the operation node is passed to the lookup.
- Should operators with generic targets be supported? Resolved: yes, the type parameters are bound from the operands.
- Should the LSP complete extension methods in member completion of the target type? Resolved: yes, in the VSCode-Extension repository.
- Should assigning to an extension property (`value.Name = x`) fall back to `set_Name`? Resolved: yes, an assignment that finds no field or property on the type uses the extension setter.
- Out of scope for this proposal: the holder name is not chosen by the author, as decided with the maintainer.
