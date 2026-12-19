# Extension Mixins

Status: In Progress
Area: Language
Author: Socordia Maintainers
Date: 2026-12-19

## Summary

An `implement <ForeignType> includes <Mixin>;` block applies a mixin to a type from another assembly. The mixin's functions become extension methods of that type, so members such as `Deconstruct` can be written once and reused across foreign types.

## Motivation

A type from another assembly cannot get members of its own. `Socordia.Base/Extensions/Tuples.scs` therefore repeats the same `Deconstruct` implementation for `System.ValueTuple` and `System.Tuple` for every arity from 2 to 8. The compiler already supports extension methods through an `implement` block on a foreign type, and its parser accepts an `includes` clause on such a block. That form is not part of the language definition, however: which mixins may be applied to a foreign type, and which member kinds are allowed, is only enforced later, at the generated block. There is no documented, reusable form for applying a mixin to a foreign type.

## Example Usage

```scs
mixin Deconstruct<T1, T2> for class, struct
{
    implement SELF
    {
        func Deconstruct(out item1: T1, out item2: T2)
        {
            item1 = self.Item1;
            item2 = self.Item2;
        }
    }
}

implement System.ValueTuple<T1, T2> includes Deconstruct<T1, T2>;
implement System.Tuple<T1, T2> includes Deconstruct<T1, T2>;
```

## Definition

```
mixin <Name><T1, ...> for <kinds>
{
    implement SELF
    {
        func <name>(<parameters>) -> <type> { <body> }
        operator func <name>(<parameters>) -> <type> { <body> }
    }
}

implement <ForeignType><A, B, ...> includes <Name><A, B, ...> [ { <members> } | ; ]
```

- `<ForeignType>` is a type of another assembly, such as `System.ValueTuple<T1, T2>` or `System.Tuple<T1, T2>`, or a primitive type.
- A name in the type arguments of `<ForeignType>` that does not resolve to a type becomes a type parameter of the generated extension methods, as it does today.
- Type arguments of the `includes` reference bind the type parameters of the mixin. Names written in the target arguments are passed on to the generated members.

## Behavior

- An `implement` block whose target is a type of another assembly or a primitive applies the mixin as extension methods.
- The `for` clause of the mixin is unchanged. Its kinds must contain the kind of the foreign type, otherwise the `includes` clause is an error. The kinds are `class`, `struct`, `union`, `enum` and `interface`.
- A union is a struct with the `UnionAttribute`, so its kind is `union`, not `struct`. A union has no methods of its own, so a mixin is the only way to give it members.
- Its `implement SELF` members become extension members of the target. `SELF` is the receiver type with the written target type arguments, and `self` is the first parameter of each generated extension method.
- An `implement ... includes ...;` block with no body contains only the mixin members. A block with a body keeps its own extension members beside the generated ones.
- Only functions, including operators, are allowed in a mixin applied to a foreign type for now. Fields, properties, events, indexers, annotations, interfaces and `requires` clauses are reported at the `includes` clause with a clear error instead of reaching the compiler's generated block.
- Type parameters of the mixin bind to the `includes` type arguments and become type parameters of the generated extension methods together with the names from the target arguments.
- `where` clauses of the mixin are carried to those method type parameters. Constraints are checked at the call site, as for any generic extension method; a constraint that names a mixin type parameter refers to the bound `includes` argument.
- Properties and indexers are not extension members in this proposal, as in the extension methods proposal. They are reported with the other forbidden member kinds.
- Mixin conflicts keep the existing rules: a member declared in the `implement` block wins over a generated one, and two mixins that generate the same member are an error.
- A mixin from a referenced library works the same way; its `for` kinds are read from its template.
- Visibility, ambiguity and import rules follow the extension methods proposal.

## Alternatives

- **Declaration-level macro calls.** A macro call could generate the `implement` blocks for all tuple arities from a range or list. Today macros only expand in statements and expressions; a macro call at top level is not a declaration, and a variable-arity template still needs a repetition construct. This would be a separate declaration-macros proposal.
- **Keep one handwritten `implement` block per tuple arity and target.** This is the current `Tuples.scs` and repeats the same accessor code eight times per target.
- **A dedicated `extend` keyword.** For example `extend System.ValueTuple<T1, T2> with Deconstruct<T1, T2>;`. This adds a second syntax for extending a type; reusing `implement ... includes ...` keeps one form.
- **An `extension mixin` declaration that names its target.** For example `extension mixin Deconstruct<T1, T2> for System.ValueTuple<T1, T2> { ... }`. This fixes one target type and loses reuse between `System.ValueTuple` and `System.Tuple`.
- **A mixin over the metadata fields of an imported type.** `$fields` could iterate the fields of a library type and generate one `Deconstruct` for every tuple arity from a single mixin. This needs access to imported metadata during mixin expansion and a matching of public property names such as `Item1`, so it is a larger separate step.

## Impact

- Compatibility: existing `implement ... includes ...` code keeps working. Mixins for declared types are unchanged.
- Compiler: `MixinExpander.ExpandImplementation` validates the target kind and the member kinds of a mixin applied to a foreign type; `CollectImplementationsListener` continues to emit extension methods through `EmitExtensions`. The parser, the mixin declaration and the template format do not change.
- LSP: mixin completion after `includes` offers mixins with only functions only in an `implement` block on a foreign type; diagnostics point at the `includes` clause; hover and definition work for generated extension members.
- Standard library: `Extensions/Tuples.scs` can declare one `Deconstruct` mixin per arity and apply it to `System.ValueTuple` and `System.Tuple` with `implement ... includes ...`, instead of copying the bodies.
- Tests: apply a generic mixin with `for class, struct` to `System.ValueTuple<T1, T2>` and `System.Tuple<T1, T2>`; call `Deconstruct` through extension resolution; errors for fields, properties, annotations and interfaces; an error when the mixin's `for` kinds do not contain the foreign type's kind; a mixin from a referenced library; existing mixin tests.

## Open Questions

- Resolved: the apply form stays `implement System.ValueTuple<T1, T2> includes Deconstruct<T1, T2>;`. A dedicated `extend ... with ...` form would add a second syntax for the same thing.
- Resolved: no new target kind is needed. The `for` clause of a mixin stays as it is; only the `implement` block that applies it to a foreign type is new. See Behavior.
- Resolved: type arguments on `includes` are written explicitly. Inferring them from the target arguments is a later step and is not part of this proposal.
- Resolved: properties and indexers stay separate, as in the extension methods proposal.
- Resolved: `where` constraints are carried to the generated methods and checked at the call site. See Behavior.
- Resolved: the macro call that generates all tuple arities is a separate declaration-macros proposal, as described in Alternatives.
- Resolved: a foreign union is a valid target. Unions cannot have methods, so a mixin is the only way to add members to one.
- Open: `planned/mixin-extensions.md` leaves open whether generic mixins may have `where` constraints at all. This proposal assumes they may, and the two proposals must be decided together.
