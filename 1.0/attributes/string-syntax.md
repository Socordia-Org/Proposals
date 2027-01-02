# String Syntax Attribute

Status: Implemented\
Area: Tooling\
Author: Socordia Maintainers\
Date: 2026-12-17

## Summary

A `string` parameter, field or return value can be marked with the syntax it holds, such as a regular expression, JSON
or a URI. The editor then offers completion, highlighting and checks for that syntax, as C# does with `StringSyntax`.

## Motivation

A string that holds a regular expression, JSON or a URI is written as plain text, so the editor treats it as any other
string. A mistake such as an unclosed group in a pattern is found only at run time.

- A pattern parameter `pattern: string` gives no completion of regex groups or quantifiers.
- An invalid pattern like `"(ab"` compiles and fails when it runs.
- A JSON or URI argument gets no help in the editor.

C# solves this with the `StringSyntaxAttribute`. Socordia has no equivalent, and its attributes are only metadata for
the runtime, so the editor cannot use them yet.

## Example Usage

```sc
func is_match(@StringSyntax(Regex) pattern: string, text: string) -> bool {
    return Regex::IsMatch(text, pattern);
}

public class Config
{
    @StringSyntax(Json)
    let Settings: string;
}
```

## Definition

```ebnf
@StringSyntax(<syntax>)
<syntax>  ::= Regex | Json | Uri | Xml | CompositeFormat | DateTimeFormat | GuidFormat
```

The attribute is written on a parameter, a field or a function that returns `string`. The argument is one of the names
above. The names match the values of the C# `StringSyntaxAttribute`, so a Socordia library can be used by C# code with the
same meaning.

## Behavior

- The attribute is valid on a `string` parameter, a `string` field and a function whose return type is `string`.
- An unknown syntax name is an error at the attribute.
- The attribute is emitted as `StringSyntaxAttribute` with the same name, so C# consumers see the same mark.
- The attribute has no effect at run time. The compiler does not check the content of a string literal against the
  syntax in this version.
- A literal passed to an parameter carrying the attribute that is not valid for the syntax gives a warning, for example a `Regex`
  parameter given `"(ab"`. A value that is not a literal is not checked.
- The attribute on a type other than `string` is an error.
- hte lsp should support all the variants like the c# extension does and provide the exact same behavior

## Alternatives

- **Type aliases such as `Regex` as its own type.** A separate type would change every API that takes a pattern.
  The attribute keeps `string` and adds only the meaning.
- **No attribute, only analyzers.** Analyzers need a per-method rule list. The attribute puts the meaning next to the
  declaration, where both the compiler and the editor can read it.

## Impact

- Compatibility: `StringSyntax` is a new attribute name. Existing code that has no attribute is unchanged.
- Compiler: emits `StringSyntaxAttribute` on parameters, fields and return values. Checks the argument name, and the
  attribute target.
- LSP: offers the syntax names after `@StringSyntax(`. Completion, highlighting and literal checks for a parameter
  carrying the attribute depend on the syntax and are a separate step.
- SDK: no change.
- Tests: an attribute on a parameter, field and return value is emitted with the attribute; an unknown name is an
  error; an attribute on an `int` is an error; a metadata check against the C# `StringSyntaxAttribute` values.

## Open Questions

- Can an attribute argument be a bare name such as `Regex`? The parser reads arguments as expressions, and no existing
  test uses a bare name, so this form must be confirmed before the feature is built.
- Should a literal that is invalid for the syntax be an error or a warning?
- Which syntaxes are in scope for the first version: only the C# set, or also Socordia-specific ones?
- Should the LSP complete the content of a `Regex` literal (groups, quantifiers), or only the syntax names?
