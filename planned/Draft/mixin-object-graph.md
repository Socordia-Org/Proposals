# Mixin Object Graph

Status: Draft\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2026-12-18

## Summary

A mixin is stored in the assembly as a graph of template objects instead of text with placeholders, and the expansion instantiates that graph directly into syntax tree nodes. No code is rendered to a string and parsed again, and every generated node knows which template node it came from, so analyzers can inspect a mixin and report findings on generated code.

## Motivation

Today a mixin compiles to a `Describe()` method that builds a `MixinTemplate` through `MixinTemplateBuilder`. The placeholders are objects (`Self`, `Argument`, `FieldLoop`, `FieldName`, `FieldType`, `ElementType`, `RuleCode`, `Value`), but everything between them is a `Literal` that holds source text. The expansion renders the fragments into one string, parses it with `CompilationUnit.FromText` and moves the resulting nodes into the type. This has consequences:

- The structure of the generated code is lost in the assembly. A tool can only show the text (`MixinTemplate.ToSource()`), not ask what the code does.
- A field loop repeats text, so a declaration inside the loop body is declared once per field. Changing `Comparable` to compare with a local variable failed with `The name 'order' is already declared` for exactly this reason. A graph knows that a declaration sits inside a `FieldLoop`.
- Generated nodes have no position (`MarkGenerated` sets `Span = null`), so an analyzer cannot attach a finding to them and cannot tell them from written code.
- Analyzers run after the mixin expansion (`MixinExpansionStage` before `AnalyzersStage`) and see only the result. Nothing checks a mixin on its own, for example a template that applies an operator to `$field` whatever its type is.
- Two parallel models exist, `Socordia.CodeAnalysis.Mixins.Templates` (records) and `Socordia.Core.CompilerService.Templates` (runtime classes), and `MixinTemplateWriter` maps between them.

## Example Usage

The mixin source does not change. This is the body of `Comparable`:

```sc
func CompareTo(other: SELF) -> i32
{
    $fields { if ($field.CompareTo(other.$field) != 0) { return $field.CompareTo(other.$field); } }
    return 0;
}
```

Today the template of this member is one `Literal` per text run between the placeholders. With the graph it is a tree of nodes:

```text
Function "CompareTo"
  Parameter "other" : Self
  Returns i32
  Body
    FieldLoop
      If
        NotEqual
          Call(Member(FieldRef, "CompareTo"), [Member(Name "other", FieldRef)])
          Int 0
        Return Call(Member(FieldRef, "CompareTo"), [Member(Name "other", FieldRef)])
    Return Int 0
```

A tool or a plugin that is written in C# can build the same graph without any source text:

```csharp
var compareTo = T.Function("CompareTo")
    .Param("other", T.Self)
    .Returns(T.Type("i32"))
    .Body(
        T.ForEachField(field => T.If(
            T.Call(field.Ref.Member("CompareTo"), T.Name("other").Member(field)).NotEqual(0),
            T.Return(T.Call(field.Ref.Member("CompareTo"), T.Name("other").Member(field))))),
        T.Return(0));
```

A template analyzer reports a finding on the mixin, with the node that causes it:

```text
Comparable.scs: Operator '<' is applied to a field of any type. Use 'CompareTo' or declare a rule for the types it supports.
```

## Definition

The runtime assembly has no dependencies, so the graph is defined there with a small closed set of classes. Syntax is one generic node with a kind and properties, and the nodes with a meaning for the template are the existing placeholders.

```csharp
// Socordia.Core.CompilerService.Templates (sketch)
abstract class TemplateNode { int Id; }

// Syntax of the generated code. Kind is the name of a node kind such as "If", "Call" or "BinaryOperator", not source text.
sealed class SyntaxNode(string kind, TemplateProperty[] properties, TemplateNode[] children) : TemplateNode;

// The placeholders that exist today, now as nodes of the same graph.
sealed class SelfNode;
sealed class ArgumentNode(string parameter);
sealed class FieldLoopNode(string separator, TemplateNode[] body);
sealed class FieldNameNode;
sealed class FieldTypeNode;
sealed class ElementTypeNode;
sealed class RuleNode(string side, TemplateNode subject);   // was RuleCode
sealed class ValueNode;

// Source text of an assembly that was written before the graph. Read, never written.
sealed class RawSyntaxNode(string text);                       // was Literal

// What the compiler does with a graph (Socordia.CodeAnalysis)
interface ITemplateInstantiator { IReadOnlyList<AstNode> Instantiate(MixinTemplate template, InstantiationContext context); }
record InstantiationContext(string Target, Arguments Arguments, IReadOnlyList<MixinField> Fields, Rules Rules);

// Where a generated node came from
record GeneratedFrom(string Mixin, int TemplateNodeId, MixinReference IncludedBy);

// Optional analysis of a template
interface IMixinAnalyzer
{
    IReadOnlyList<DiagnosticDescriptor> SupportedDiagnostics { get; }
    void Analyze(TemplateAnalysisContext context);
}
```

## Behavior

- **Authoring stays the same.** The parser reads the mixin as today. `MixinTemplateModelBuilder` translates the parsed body into graph nodes node by node instead of cutting source text into fragments (`MixinFragmenter`). A placeholder becomes its node, any other syntax becomes a `SyntaxNode` of the kind of its AST node.
- **Storage.** `MixinTemplateWriter` keeps emitting a `Describe()` method that constructs the graph with the builder, so the template stays readable by reflection and needs no new metadata format. `Literal` is no longer written.
- **Instantiation.** The expander walks the graph with an `InstantiationContext` and creates AST nodes directly. A `FieldLoopNode` instantiates its body once per field and a `ArgumentNode` becomes the node of the argument. No text is rendered and `CompilationUnit.FromText` is not called for mixin members.
- **Hygiene.** A local that a template declares inside a `FieldLoopNode` is scoped to one iteration or gets a fresh name, so the body can declare a variable without a clash between fields.
- **Origin.** Every instantiated node gets a `GeneratedFrom`. It replaces `Span = null`, so a finding on generated code can point to the template node and to the `includes` clause that caused it.
- **Template analyzers.** An `IMixinAnalyzer` visits the graph once per mixin. It runs when a library is compiled and when an editor reads the template of a referenced assembly, because no source is needed. It is optional: without any analyzer the expansion behaves as it does without this proposal.
- **Instance diagnostics.** Existing analyzers see generated nodes with their origin. A finding on a generated node is reported at the `includes` reference, with the mixin and the template node in the message. Analyzers that judge written style, such as whitespace or unused functions, skip nodes that have an origin.
- **Old assemblies.** A template that contains `Literal` fragments is read as `RawSyntaxNode`. The expander parses its text as it does today, and template analyzers report it as opaque, because they cannot look inside it.
- **Printing.** `MixinTemplate.ToSource()` becomes a printer over the graph, so the source shown for a generated member (see `../1.0/mixin-extensions.md`) follows the formatter instead of the text of the original file.
- **Errors.** A graph that names an unknown node kind or a missing property is a compile error at the mixin, not at the type that includes it.

## Alternatives

- **Keep text templates and add a better parser step.** The structure would still be recovered from text at every expansion, and there would still be no origin on the nodes.
- **A typed class for every node kind (about 100 AST classes, mirrored in the runtime).** Strong typing, but the runtime would copy the whole syntax tree and change with every new language feature. The generic `SyntaxNode` with a converter in `Socordia.CodeAnalysis` keeps the runtime small.
- **Serialize the mixin's AST as a binary resource.** Compact, but it needs a new metadata format and a reader in every tool. `Describe()` already works and can be inspected without one.
- **Macros as the mechanism.** The macro system could generate members, but a macro runs when the type is compiled and has no template to inspect.

## Impact

- Compatibility: mixin source does not change. Assemblies with `Literal` templates still load through `RawSyntaxNode`. The version of the template format is written so a reader can refuse a newer one.
- Compiler: `MixinTemplateModelBuilder`, `MixinTemplateWriter`, `MixinTemplateReader` and `MixinExpander` change. The renderer (`MixinTemplateRenderer`, `RenderBody`) and the text parse step are removed once no path needs them. The two parallel template models are merged into one.
- Dependencies: the graph classes live in `Socordia.Runtime`. Only `SocordiaC` references it today, so `Socordia.CodeAnalysis` needs a reference or the vocabulary moves to a shared assembly.
- LSP and SDK: hover and definition for generated members can name the template node. The analyzer API gets `IMixinAnalyzer`.
- Tests:
  - Round trip: the AST of every base mixin, translated to a graph and instantiated, equals the AST of the current text path. This is the safety net for the migration.
  - An old assembly with `Literal` templates still expands.
  - A declaration inside a field loop does not clash between two fields.
  - A generated node has an origin, and a finding on it is reported at the `includes` reference.
  - A template analyzer finds an operator applied to `$field`.
  - Instantiator: `$name`, `SELF` and a type parameter are built from the graph, a defaulted type parameter reports failure and keeps the text path, and every base mixin carries a graph exactly when the parser kept its placeholders.
- Migration in steps: (1) graph classes and the builder, with `RawSyntaxNode` for everything, (2) instantiator and the round-trip test, (3) origin on nodes, (4) template analyzers, (5) remove the text renderer.

## Open Questions

- Placeholders inside strings and names: `Serialize` writes `"$field="`, `DebugPrint` writes `"SELF { "`, and a parameter is named `__$field`. A string property needs a value that is a list of text and placeholder parts, resolved when the template is instantiated.
- `$fields` blocks: the parser skips the separator and the block, so they are not nodes today. The body is a list of statements in one place (`$fields { total = total + $field; }`) and a single expression in another (`$fields(' + ", " + ') { $field }`). The parser has to read both forms as a loop node.
- Separators: decided as an explicit node. A loop node carries its separator as a node of its own, with a kind that says where it applies: an operator between expressions (` + ", " + `) or a list separator (`, ` between arguments). The graph states this kind when the template is written, so the reader does not infer it from the parent.
- `$fields` parsing: decided to read both forms as loop nodes, the statement form (`$fields { total = total + $field; }`) and the expression form (`$fields(' + ", " + ') { $field }`). This changes the parser, which today skips the block, and so it also affects macros.
- Implemented so far:
  - `SyntaxEncoder` and `SyntaxDecoder` describe any node as kind, properties and children, and every mixin declaration of the base library survives the round trip.
  - Generated members keep their origin in `AstNode.Origin`, not in `Tag`, because `Tag` of a document root holds its scope.
  - Rendered mixin members match their declaration node by node for all base mixins (`SyntaxTreeDiff`). The rule blocks of a mixin are empty nodes in the declaration and are left out of the comparison.
  - SOC034 (`MixinOperatorOnFieldAnalyzer`) warns when a mixin applies an operator to `$field`. It is a diagnostic analyzer that reads the mixin declaration from the source, not an `IMixinAnalyzer` on the graph. The declaration does not reach the analyzers in the build, because the expansion removes it. The source was chosen over changing the pipeline.
  - The instantiator builds a member from its graph when the parser kept every placeholder (`MixinInstantiator`). `SELF`, a `$name` placeholder and a type parameter become the target type, the syntax of the argument node or the type argument, so no text is rendered and parsed again for that member. Members with a `$fields` block, a `$code` placeholder or a placeholder inside a string keep the text path; a type parameter or parameter that takes its default also falls back to text, because a default is text in the template. `SyntaxDecoder` now stores a property with the declared type of the property, so a null default and a literal's `object` value read back with the type they were written with. Of the base mixins, `Collection`, `EqualityBy`, `Identified`, `Iterator`, `Ordering` and `Versioned` take the graph path.
  - The statement form of `$fields { … }` is read as a `FieldLoop` node. It derives from `EmptyNode`, so every stage that does not know loops sees what it saw when the parser skipped the block. The parser reads the body ahead and falls back to skipping it when it does not read as statements, so `Deconstruct` and the expression form stay empty nodes. The compiler suite stays at 29 failures, the same as at HEAD. The earlier attempts failed because they replaced the skip instead of falling back to it. The instantiator expands a loop once per field, in place, so a declaration in a loop body stands once per field. A member takes the graph path only when the loops of its text and of its tree match, so a loop the parser dropped never disappears silently. `Aggregates`, `Arithmetic`, `Comparable`, `Copy`, `Disposable`, `Equality`, `Hashing`, `Increment`, `Ranging` and `Tolerance` now take the graph path, and a test compares it node by node with the text path for sixteen base mixins.
- Parser change, first attempts reverted: replacing the skip of `$fields` in the statement parser and in the expression parser raised the compiler suite from 29 to 118 failures. The statement form now works as a read-ahead with a fallback to the skip, see above.
- Placeholders inside strings are a node of their own, `MixinString`. Its `Parts` are plain text and markers (`SELF`, `$field`, `$fieldType`, `$elementType`, a parameter or a type parameter), and the instantiator writes the text for one type into a plain literal. A marker that needs a loop is only accepted inside one. A string with a hole of its own, such as `"${count + 1}"`, or one that mixes a placeholder with a stray `$`, has no graph and keeps the text path, because a graph of text cannot describe a value at run time. The parser keeps the string as a literal that holds the marker as text, or as an interpolated string, so the encoder reads both through a hook (`TemplateStrings.Replace`). A test compares the graph with the text path for a mixin with `SELF`, a type parameter, a parameter and a `$field` in strings.
- The expression form `$fields(' + ", " + ') { body }` is a `FieldLoopExpression`, a `Placeholder` named `fields` that keeps its operator, the text of its separator and its body, so stages that do not know loops see the placeholder they saw before. The parser accepts it only as an operator, a string and the same operator, with one expression in the block; anything else is skipped as before. The instantiator writes it as the left nested chain the text path builds, `left + body0 + ", " + body1 + …`, and only when the loop is the right operand of its own operator, because the same loop elsewhere joins differently. A tree does not keep a parenthesis, so `a + (b + c)` and `a + b + c` look alike. A body that is one chain of the joiner itself, such as `$field + 1` or `"x=" + $code(text, $field)`, flattens into the left nested chain the text path writes, so the graph takes it; a chain of the joiner on the right of the joiner (`$field + (1 + 2)`) keeps the text path, because it would group differently. `ToString` takes the graph path, and a test compares it with the text path. A type without fields has nothing to join, so the graph reports failure and the text path decides.
- `$code(side, subject)` is a `RuleCode`, a `Placeholder` named `code` with the side and the subject as its second child, so stages that do not know rules see the placeholder they saw before. The parser reads the side and one expression ahead and falls back to skipping the arguments when it does not read as one. A rule's code has its own graph, a `Block` for a list of statements or the expression itself, with `$value` in it for the subject; the parser reads the rule body wrapped in a function and encodes the block, so no placeholder has to be cut from text. The member graph carries `RuleCode` wherever the field loop stands; the instantiator selects the rule by the type of the field (exact name, then `*[]`, then `*`), substitutes its graph with `$value` as the resolved subject, and puts the statements of a block in place of the placeholder. A rule of an array field applies to its element type. Because a rule's text is put where the placeholder stood, a `$code` in an expression is taken only when the rule's result is atomic — a name, a literal, a member access or a call — and a `$code` in a list of statements only when the rule is a block; the rest keeps the text path. Without a graph the rule keeps the text path and reports as before.
- The loop in a parameter list is a `FieldLoopParameter`, a `ParameterDeclaration` the signature leaves out of `Parameters`, so every stage that does not know mixins sees the empty list it saw before. The parser reads `$fields(", ") { out __$field: $fieldType }` ahead and falls back to skipping it when it does not read as one parameter; only `SignatureParser` asks for the loop, primary constructors and mixin parameter lists keep the skip. The instantiator turns the loop into one parameter per field, with `$field` and `$fieldType` written in. The tokenizer joins a name written against `$field`, such as `__array_$field`, into one identifier when the lexer split it into name, `$` and `field`; before, the identifier was a parse error. `Deconstruct` now takes the graph path.
- `Packable`, `Serialize`, `Deserialize` and `DebugPrint` take the graph path too: their `$code` placeholders and `$rule` blocks are graph nodes now. The renderer and the text path stay; they are the fallback for a member whose graph is missing or cannot be instantiated (an old assembly, a placeholder the parser skipped, a default argument, a rule without a graph).
- The graph travels in the assembly. The runtime has `GraphNode`, `GraphList`, `GraphPrimitive` and `GraphEnum`, `MixinTemplateBuilder` gets the calls `BeginNode`, `BeginList`, `PrimitiveValue`, `EnumValue` and `EndGraph`, and `MixinTemplateWriter` writes the graph of each member and of each rule into `Describe()` beside its fragments. `MixinRule` carries the graph of the rule's code, and the builder closes the last member before it starts a rule, so the graph of the rule stays with the rule. A library test applies a mixin with `$code` and a `$rule` across an assembly boundary and checks both the template's graphs and the generated member. A plain value is stored as text with the full name of its type and read back with that type, so an `i32` stays an `i32`. `MixinTemplateReader` rebuilds the graph and drops it when this compiler does not know a node kind, an enum member or an element type, so an assembly of another compiler version still expands from its fragments. A test compiles a library and applies it from another compilation; it fails when the reader reads a value with the wrong type, so the consumer does use the graph.
- Still open: the vocabulary stays in `Socordia.Runtime` as plain classes, one per node shape, and the graph is stored as builder calls. The fragments and the renderer are kept beside the graph as the fallback path, decided to stay even though every base mixin now carries a graph.

- Does a generic `SyntaxNode` with properties cover every AST node? The nodes read for this proposal (`MixinDeclaration`, `ClassDeclaration`, `ImplementationDeclaration`) keep their data in `Children` and `Properties`, but this was not checked for all of them.
- Should the graph be written as builder calls in `Describe()` or as a compact binary resource? Large templates make many calls. It is builder calls for now, and nobody has measured the size of a large template.
- Decided: the vocabulary lives in `Socordia.Runtime`, and `SocordiaC`, which reads and writes it, maps it to the nodes of `Socordia.CodeAnalysis`, so the code analysis needs no reference to the runtime.
- Mixin capabilities are not part of this proposal. A template could declare what it needs from the type and from its fields, for example `requires fields: System.IComparable<SELF_FIELD>;`, and report one error at the `includes` clause when that is not met. This waits for the graph, and a later proposal decides it.
- How are rules (`$rule`, `$code`) analyzed: as part of the graph of the member that uses them, or on their own?
- Do template analyzers get their own diagnostic ids, or the range of the existing built-in analyzers?
