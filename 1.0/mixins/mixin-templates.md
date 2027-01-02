# Mixin Templates

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-21

## Summary

A mixin template language that runs during expansion: compile-time conditions and variables, member loops with
filtering and ordering, name transforms, generated constructors, hygiene via `$gensym`, rule fallbacks by type
category or interface constraint, and member requirements in `requires`. Together these let one mixin adapt to the
shape of its target instead of only repeating a fixed body. `$doc` generates documentation for generated members,
and SOC042 reports a rule whose side no `$code` requests.

## Motivation

A mixin that adds `Equals`, `Hashing`, serialization or wrappers needs to ask what the target provides. Without
conditions a mixin can only generate every member unconditionally; without loops over methods, parameters or
attributes it cannot delegate or wrap existing members; without ordering or filtering a generated declaration cannot
depend on a stable member order; and without member requirements a mixin cannot state that it needs a property or
function rather than only an interface.

## Example Usage

```sc
public mixin Rules for class
{
    requires prop Count: i32, func Clone() -> Self;

    $let hasX = $has(field, X);
    $if $hasX && $is(class) { let HasX: bool; }
    $else { let MissingX: bool; }

    $properties(where: $name != "X", order: $name, descending: true) {
        $doc("Extra $name property.")
        let Extra$name|pascal: i32;
    }

    $init {
        $fields { self.$name = $name; }
    }

    $rule(text, i32)    { "number" }
    $rule(text, *:IMarker) { "marked" }
    $rule(text, ?class) { "class" }
    $rule(text, *[])    { "array" }
    $rule(text, *)      { "other" }

    implement SELF
    {
        func Describe() -> string
        {
            return $fields(' + ", " + ') { $code(text, $field) };
        }
    }
}
```

## Definition

```ebnf
<mixin_condition> ::= "$if" <expression> "{" <body> "}"
                   | "$when" <expression> "{" <body> "}"
                   | "$else" "if" <expression> "{" <body> "}"
                   | "$else" "{" <body> "}"
<mixin_variable>  ::= ("$let" | "$const") <name> "=" <expression> ";"
<mixin_loop>      ::= "$" <loop-kind> <loop-options>? "{" <body> "}"
<loop-kind>       ::= "fields" | "properties" | "methods" | "parameters" | "constructors"
                   | "indexers" | "attributes" | "constants"
<loop-options>    ::= "(" ("where" | "order" | "descending" | "separator") ":" <expression>
                           ("," ...)* | <separator> ")"
<mixin_init>      ::= "$init" <parameters>? "{" <body> "}"
<mixin_doc>       ::= "$doc" "(" <string> ")"
<transform>       ::= "upper" | "lower" | "pascal" | "camel" | "snake" | "prefix" "(" ... ")"
                   | "suffix" "(" ... ")" | "concat" "(" ... ")" | "length" | "trim"
                   | "replace" "(" ... ")" | "gensym"
<rule-selector>   ::= <typename> | "*:" <typename> | "?" <target-kind> | "*[]" | "*"
<member-require>  ::= <interface-typename>
                   | "func" <name> "(" <parameters> ")" "->" <type>
                   | "prop" <name> ":" <type>
                   | "let" <name> ":" <type>
```

## Behavior

- Conditions select the first matching branch; `$if`, `$when`, `$else if` and `$else` are supported. Expressions may
  use `!`, `&&`, `||`, `==`, `!=`, `<`, `<=`, `>`, `>=`, `+`, `-`, `*`, `/`, `%`, string members (`StartsWith`,
  `EndsWith`, `Contains`, `ToUpper`, `ToLower`, `Trim`, `Replace`, `Length`) and compile-time predicates: `$has`,
  `$hasAttribute`, `$implements`, `$is`, `$isMutable`, `$isStatic`, `$param` and the loop-count functions.
  `$hasAttribute(Name, argument, …)` also checks the attribute's argument values in order.
- Attributes of a mixin are rendered before they are attached to the target, so their arguments may use mixin
  parameters and placeholders. Library templates keep the raw attribute text including those placeholders.
- `$let` and `$const` bind compile-time values; `$const` bindings cannot be reassigned. Mixin parameters and the
  target's name and kind are available as values.
- Loops repeat their body per member. Inside a loop `$name`, `$type`/`$memberType`, `$kind`, `$index`, `$count`,
  `$first`, `$last`, `$isStatic`, `$isReadOnly`, `$isMutable` and `$attributes` describe the current item, and the
  kind-specific name (`$field`, `$property`, `$method`, `$parameter`, `$constructor`, `$indexer`, `$attribute`,
  `$constant`) is available. In `$attributes`, `$attributeText` is the rendered attribute source and `$arguments`
  its argument values joined by commas.
- `$isMutable()` reports whether the target type is mutable: a class, including a referenced class, or a `mut struct`.
  A plain `struct`, `enum`, `union`, `interface` and a referenced value type are immutable. `$isMutable(kind, name)`
  reports whether the named member is mutable: a `let mut` field, a property or indexer with a setter or `mut get`,
  a `mut` method or a `mut` parameter. Constructors, constants and attributes report false, and a missing member is
  not mutable. Inside a member loop, bare `$isMutable` is the mutability of the current member.
- Loop options `where` and `order` filter and sort items; `descending: true` reverses an order; `separator` or a
  first positional string joins repetitions. `$parameters` uses the enclosing method's parameters when inside one,
  otherwise the target's parameters.
- Transforms apply with `|` or as a call: `upper`, `lower`, `pascal`, `camel`, `snake`, `prefix`, `suffix`, `concat`,
  `length`, `trim`, `replace` and `gensym`. `$gensym` appends a per-expansion counter.
- `$init` generates a constructor, optionally with a parameter header. The body is rendered with the same template
  constructs. Instance field initializers are assigned at the start of the generated constructor, and without an
  explicit header the target's primary constructor parameters are synthesized, including `mut`. An explicit header
  keeps its parameter list; a target with a primary constructor still receives its generated properties.
- `$doc("…")` before a generated member emits a `///` doc comment. Placeholders, transforms, loop values and mixin
  parameters are expanded. Plain text is escaped and wrapped in `<summary>`; text containing XML markup is kept as
  written. Multi-line content gets one `///` prefix per line.
- A `///` description on the mixin declaration documents generated members that have no doc comment of their own,
  including members inside `implement SELF`. A member's own doc comment or `$doc` wins over the mixin description.
- Rules are selected by specificity: exact type, matching `*:IFoo` constraint, target kind (`?class`, `?struct`,
  `?enum`, `?union`, `?interface`), `*[]`, then `*`. Nested generic type arguments are scanned as one selector. Ties
  report an ambiguous rule selection instead of choosing one.
- `requires` accepts interfaces and member signatures (`func`, `prop`, `let`), comma-separated in one clause. Member
  requirements compare name, parameter types and return type; parameter names are ignored. `Self` and `SELF` stand
  for the target type. A member generated by another mixin in the same expansion satisfies a requirement.
- Missing interfaces, missing members, unmatched rule types and ambiguous rule selections are compile-time
  diagnostics. The diagnostics do not prevent the rest of the mixin from expanding.
- A `$rule` whose side no `$code` in the same mixin requests is reported as warning `SOC042` on the whole rule block:
  `Rule for side '<side>' is never used: no $code in mixin '<mixin>' asks for '<side>'.` `$code` in rule bodies
  counts; occurrences in comments and strings do not.
- Expansion remains compile-time only; no template state survives into the generated assembly.

## Alternatives

- **Only `$if $type.StartsWith("...")`.** Enough to distinguish tuple targets, but cannot gate members on what the
  target provides or generate from existing members. The condition was generalized instead.
- **Runtime reflection.** Generated code should be ordinary compiled members; checking the target at compile time
  keeps the output statically typed and usable from libraries.
- **One rule per member.** Requiring every mixin to list concrete member names prevents reuse for arbitrary targets.
  Selectors with category and interface fallbacks keep rules independent of names.

## Impact

- Compatibility: existing mixins without the new constructs render unchanged. Rules that previously relied on the
  fixed exact/`*[]`/`*` order still select the same rules; new selectors only win when more specific.
- Compiler: `MixinLogic`, `MixinFragmenter`, `MixinTemplateModelBuilder`, `MixinExpander`, `MixinDeclarationParser`,
  `MixinSourceText` and `MixinRequirements` evaluate and validate the constructs, including rendered attributes and
  their arguments; `$rule` scanning handles interface and kind selectors and nested generic arguments.
  `MixinTemplateModelBuilder` and `MixinFragmenter` generate doc comments, and `UnusedMixinRuleAnalyzer` reports
  unused rule sides.
- LSP: generated members keep their origin to the mixin; diagnostics report missing requirements, ambiguous or
  missing rules and unused rule sides at the source declaration. `$doc` is included in template completion, hover and
  highlighting.
- Tests: `MixinTests`, `MixinPlaceholderTests` and `MixinParsingTests` cover conditions, loops, options, transforms,
  `$init`, `$doc`, parameterized attributes, rule selectors and ambiguity, and member requirement matching.
  `UnusedMixinRuleTests` covers SOC042; `MixinTemplateTests` covers the editor tokens and `$doc` hover.

## Open Questions

- Should `$quote`/`$splice` AST splicing be added, or are source-text placeholders with `$gensym` sufficient?
  Partly answered: `$let name = $quote { … };` and `$splice($name)` were added for source-text fragments, which are
  spliced at each use with their placeholders resolved there. AST splicing is still open; see
  [mixin-object-graph.md](../../draft/mixins/mixin-object-graph.md).
- Decided with the maintainer: loops over static members become distinct from `$constants` once the language supports static members broadly.
- Decided with the maintainer: an unmatched or ambiguous rule is a hard error, and the generated member is suppressed.
