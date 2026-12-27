# Nested Types and Type-Generating Mixins

Status: Accepted\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Allow type declarations inside a class or struct (classes, structs, enums and interfaces), so they can be referenced from the outer type. Allow a mixin to generate such a nested type, using the builder mixin as the first example, where it generates an inner `<Type>Builder` class.

## Motivation

Today a type body accepts only members: `func`, `constructor`, `destructor`, `finalizer`, `let`, `prop`, `event` and `$` placeholders. A helper type that belongs to one class has to be a top-level declaration, which pollutes the module namespace and separates the helper from its owner.

```sc
class Person {
    let Name: string;
}

// Today: the builder has to live at module level, next to Person.
class PersonBuilder {
    let mut Name: string;
    func Build() -> Person { ... }
}
```

The builder mixin cannot generate such a helper either. `Builder` only adds `With<Field>` methods and `Build` to the target itself, so a builder that is a separate type cannot be expressed in a mixin today.

## Example Usage

```sc
class Person {
    let Name: string;
    let Age: i32;

    // Nested class and enum, both usable from outside as Person.Builder and Person.Role.
    class Builder {
        let mut Name: string;
    }

    enum Role {
        Admin,
        Guest
    }

    func role() -> Person.Role { return Person.Role::Admin; }
}

let builder = Person.Builder::new();
let role = Person.Role::Admin;
```

Type-generating mixin, using the builder mixin:

```sc
class Person includes Builder {
    let mut Name: string;
    let mut Age: i32;
}

// The mixin generates Person.Builder, an inner class with one mut field per field of Person,
// one With<Field> method per field and a Build method that returns a Person.
let person = Person.Builder::new().WithName("Ada").WithAge(36).Build();
```

## Definition

```ebnf
// Member of a class, struct or interface body.
<nested-type-declaration> ::=
      <attributes>? <modifiers>? class <Name> <generic-params>? <body>
    | <attributes>? <modifiers>? struct <Name> <generic-params>? <body>
    | <attributes>? <modifiers>? interface <Name> <generic-params>? <body>
    | <attributes>? <modifiers>? enum <Name> <body>

// Type reference to a nested type, qualified by the outer type.
<qualified-type-name> ::= <Outer> "." <Nested> ( "<" <type-args> ">" )?

// Mixin placeholder that generates a nested type.
$type <Name> { <template-body> }
// $type <Name> { ... } generates a class nested in the target. SELF in the name is the target, and in the body the name of the placeholder is the nested class.
```

Grammar additions:

- `TypeMemberParser` accepts `class`, `struct`, `interface` and `enum` as member starts. They reuse `ClassDeclarationParser`, `StructDeclarationParser`, `InterfaceDeclarationParser` and `EnumDeclarationParser`.
- `TypeNameParser` accepts a dotted name whose first segment is an outer type.

## Behavior

- A nested type is a member of its outer type. Its scope is the outer type's body: the outer type's name and its other nested types are visible inside it without qualification.
- A nested type is referenced from outside as `Outer.Nested`. The unqualified name is not visible outside the outer type.
- Nested types may be nested again. The nesting depth is not limited.
- A nested type has no implicit access to instance members of the outer type. It gets access only to the outer type's static members, like C# nested types. Access to outer instance state needs an explicit reference passed in.
- Modifiers `public`, `private` and the default access follow the existing rules. The default is `internal`, as for top-level types. A `private` nested type is visible only inside the outer type.
- A nested enum or struct inside a class follows the same rules as a top-level one. Its members, `includes` clauses and `where` constraints are checked as for a top-level declaration.
- Name clashes: a nested type cannot have the same name as a member of the outer type or as another nested type of the same outer type. The diagnostic is `Duplicate member '<name>' in type '<Outer>'`.
- The outer type's generic parameters are not visible in a nested type unless the nested type declares its own parameter. A nested type is not implicitly generic over the outer parameters.
- Compile time: nested types are collected recursively, before member signatures are bound, so references to `Outer.Nested` in signatures resolve.
- Emitted metadata: nested types are emitted as CLR nested types (`TypeDef` with a declaring type), not as mangled top-level names. This keeps reflection, `TypeBridge` and the existing `FindNestedType` lookup for referenced assemblies consistent.
- Mixin `includes` on a nested type runs for that nested type. A mixin sees the nested type as its target, with `SELF` set to the nested type.
- Type-generating mixin: `$type <Name> { ... }` in the mixin body generates a nested class in each target that includes the mixin. The name is resolved per target before the nested type is created. The body is parsed again for every target, as all mixin members are today.
- A type generated by a mixin is an ordinary nested type. It can be referenced by `Outer.Generated`, and its own mixins apply.
- Errors:
  - `Nested type '<Name>' cannot be declared in a <kind> body` for placeholder misuse outside a class or struct.
  - `Type '<Outer>' has no nested type '<Name>'` for an unknown qualified name.
  - `Generated type '<Name>' from mixin '<Mixin>' clashes with member '<Member>' of '<Type>'` when a generated name is already taken.

## Alternatives

- **Mangled top-level names** (`Person_Builder`): simple to implement, but the type is not scoped, reflection shows it at module level and it does not match user expectations.
- **Only enums and interfaces nested**: smaller scope, but the builder example needs nested classes, so it does not solve the motivation.
- **Keep mixins generating only members**: the builder would still need a separate top-level type. This rejects the requested use case.
- **Partial classes across declarations**: moves the problem but does not give a scoped inner type.

## Impact

- Compatibility: existing sources are unaffected. A class body that today reports `Unexpected type member class` now accepts the declaration. Existing `Outer.Name` references are not valid today, so nothing that compiles changes meaning.
- Parser: `TypeMemberParser`, `TypeNameParser` and the `TypeName` AST need a qualified form. `ClassDeclaration`, `StructDeclaration`, `EnumDeclaration` and `InterfaceDeclaration` already allow nested member lists, so the AST change is small.
- Compiler (`SocordiaC`):
  - `CollectTypesStage` and `CollectClassesListener` collect nested declarations recursively, and `Mappings.Types` holds them.
  - Type definitions are created with a declaring type so the output has CLR nested types.
  - `CollectClassMembersListener.ShouldListenToChildren` is `false` for class nodes, so nested declarations need their own collection step.
  - `ImplementInterfacesStage`, `MutabilityValidationStage` and the generic constraint checks iterate over top-level declarations and must also visit nested ones.
- Semantics (`Socordia.Semantics`):
  - `TypeNameBinder` and `TypeNameBinderContext` resolve the outer scope chain, including `ContainingType` for nested types.
  - `SymbolFactory` and `SemanticModel` report the nested type with its containing type.
- Mixins (`Socordia.CodeAnalysis\Mixins`):
  - `MixinTarget` covers nested declarations.
  - `MixinTemplateModel` gets a new kind for generated types (for example `MixinMemberKindName.NestedType`) that matches `MixinMemberKind` in the runtime.
  - `MixinTemplateModelBuilder` and `TemplateFragment` parse `$type`.
  - `SELF` inside a nested type refers to the nested type, not to the outer type.
- LSP and SDK: go to definition, hover and completion must handle `Outer.Nested`. The `Socordia.Analyzers.Api` and document symbol outline show nested types as children.
- Formatting: `Socordia.Formatting` indents nested declarations inside a class body.
- Documentation: `docs/implemented.md` and the mixins chapter in `learn/src/mixins.md` need updates when this is implemented.
- Tests needed:
  - Parser: nested class, struct, enum and interface; a nested type that is nested again; a parse error for a misplaced `$type`.
  - Semantics: `Outer.Nested` resolution from outside and unqualified resolution inside; a duplicate name diagnostic; a private nested type used from outside.
  - Emit and runtime: a CLR nested type exists and can be instantiated and read; a nested enum value is used at run time.
  - Mixins: the `Builder` fixture generates `Person.PersonBuilder`; `WithX` on the builder returns the builder; `Build` returns a `Person`; a generated name clash is reported.
  - Regression: existing `BuilderMixinTests` and `ClassInheritanceTests` still pass.
  - Fixture files in `CompilerCompatibility.Tests\Fixtures\Features` and `Fixtures\Errors`.

## Open Questions

- **Name of the generated builder type.** `$typeBuilder` in the request is read here as a placeholder that expands to `<Type>Builder`, so `Person` gives `PersonBuilder`. Should the builder be `Person.Builder` instead? A nested `Builder` inside a type that also includes the `Builder` mixin is confusing, which is why this proposal uses `PersonBuilder`.
- **Builder mixin behavior.** Should the existing `Builder` mixin keep generating `With<Field>` and `Build` on the target, and only add the nested builder through a new mixin, or should `Builder` change? Changing it would break existing `Person.WithName(...)` code, so a separate mixin (for example `TypeBuilder`) is an option.
- **Default access of a nested type.** Is the default `internal`-like (visible in the module, as top-level types are) or `private` (visible only in the outer type)?
- **Outer instance access.** Should a nested class be able to hold a reference to an outer instance, as C# does with `this` on the outer type, or should this stay out of scope?
- **Nested generic types.** Should a nested type use the outer type's generic parameters implicitly, or must it declare its own?
- **Interface nesting.** Should an interface be allowed to contain a nested type, and should a nested type in an interface be implicitly static?
- **Mixin generation scope.** Should a mixin also be able to generate top-level types, or only nested ones?
- **Name placeholder syntax.** Is `$type Name { ... }` the right placeholder, or should the existing `$rule` / `$fields` style be used, for example `$nested(Builder) { ... }`?

