# Inline IL

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Allow a function body to contain an `il { ... }` block that emits raw CIL instructions directly into the compiled method, for rare low-level operations that Socordia syntax cannot express.

## Motivation

Some .NET runtime primitives and micro-optimizations map directly to single CIL instructions that have no surface syntax in Socordia:

- `cpblk` / `initblk` / `sizeof` / `localloc` variants with prefixes such as `unaligned.` or `volatile.`
- `tail.` calls for tail recursion in performance-critical helpers
- Direct `conv.*` sequences when working around compiler or backend limits
- Low-level library helpers (similar to `System.Runtime.CompilerServices.Unsafe` in .NET, which itself relies on IL)

Today the only options are referencing an external C#/IL helper assembly or adding a dedicated compiler feature for every instruction.

## Example Usage

```sc
func add(a: i32, b: i32) -> i32
{
    il {
        ldarg a
        ldarg b
        add
        ret
    }
}

func zero_bytes(target: u8*, count: i32)
{
    il {
        ldarg target
        ldc.i4.0
        ldarg count
        initblk
    }
}

func make() -> i32
{
    let result: i32 = il -> i32 {
        ldc.i4.1
        ldc.i4.2
        add
    };
    return result;
}
```

## Definition

```sc
il { <instruction>* }
il -> <Type> { <instruction>* }

<instruction> ::= <label> ":"
                | <label> ":" <prefix>? <opcode> <operand>?
                | <prefix>? <opcode> <operand>?

<opcode>      ::= <dotted-cil-mnemonic>   // e.g. ldarg, ldc.i4.0, conv.u8, add, ret
<operand>     ::= <identifier>            // parameter, local, or label
                | <literal>               // integer, float, or string literal
                | <type-name>             // resolved in the enclosing scope
                | <member-reference>      // e.g. Type::Method or Type::Field
```

## Behavior

- `il` is a reserved keyword. It opens an `il { ... }` block as a statement, or an `il -> <Type> { ... }` expression.
- The language server offers completion in inline IL blocks; see [LSP support](#lsp-support).
- Instructions are separated by newlines or semicolons. A label can precede an instruction on the same line. Instruction parts carry source spans for editor highlighting and hover.
- An untyped `il { ... }` statement block that neither ends in `ret` nor `throw` must leave the evaluation stack empty at the end of the block.
- A typed `il -> <Type> { ... }` expression must leave exactly one value of `<Type>` on the stack at the end of the block; it can be used wherever that type is expected. A typed block ending in `ret` or `throw` never produces a value and is unreachable where a value is expected.
- `il` needs no additional opt-in marker. The `il` block itself is the explicit escape hatch.
- Unknown mnemonics and recognized but unsupported opcodes are compile-time errors. The initial subset covers argument and local access, literals, arithmetic, comparison, conversion, control flow, direct calls, constructors, fields, type operations, and basic memory operations. Indirect calls (`calli`) and function pointer loads (`ldftn`) are outside this version.
- Prefixes (`volatile.`, `unaligned.`, `constrained.`, `tail.`, `readonly.`) are written inline before the instruction on the same line (for example `tail. call Helper::Again()`).
- Operands are checked according to the opcode's operand kind:
  - `ldarg` / `starg` / `ldarga` accept a parameter name or index of the enclosing method (including `self` on instance methods).
  - `ldloc` / `stloc` / `ldloca` accept a local variable name in scope.
  - Branch instructions (`br`, `br.s`, `brtrue`, `brfalse`, `beq`, etc.) accept a label declared inside the same `il` block; jumping out of or into the middle of an `il` block is an error.
  - Type operands (`box`, `unbox.any`, `castclass`, `isinst`, `initobj`, `sizeof`, `newarr`, etc.) resolve through the enclosing file's imports and type scope.
  - Member operands (`call`, `callvirt`, `newobj`, `ldfld`, `stfld`, `ldsfld`, `stsfld`, etc.) resolve to a concrete method, constructor, or field; missing or ambiguous references are compile-time errors, unless an explicit signature is given such as `call Math::Abs(i32)`. If the stack types determine a single overload, no signature is needed.
  - Constant operands (`ldc.i4`, `ldc.i8`, `ldc.r4`, `ldc.r8`, `ldstr`) must match the opcode's literal type.
- Stack balance and verification:
  - Both forms are incompatible with async methods, iterators and expression-tree lowering.
  - `il` blocks bypass Socordia's normal borrow/mutability and type checks inside the block, so callers can violate memory safety or produce unverifiable IL (`InvalidProgramException`) if misused.
- Inline instructions are inserted at an entry marker after Cilica code generation. The generated branches and exception-region offsets are relocated along with the inline instructions.
- Debug builds map each IL instruction to its source span in the portable PDB and relocate the surrounding sequence points and local scopes.

## LSP support

Completion, hover and highlighting must work inside `il { ... }` blocks, even though the body is raw CIL and bypasses Socordia's normal type checking.

**Completion contexts** (new `CaretContextKind` values, resolved by `CaretContextResolver` before the registered `ContextCompletionHandler`s run):

1. **`IlOpcode`** — caret at the start of an instruction line inside an `il` block. Suggested items are all CIL mnemonics that fit the partially typed prefix, followed by the inline prefix forms (`tail.`, `volatile.`, `unaligned.`, `constrained.`, `readonly.`). Selecting an opcode replaces the complete partially typed mnemonic and adds a separator if needed.
2. **`IlOperand`** — caret after an opcode that takes an operand. The expected operand kind decides the list:
   - `ldarg` / `starg` / `ldarga`: parameter names from the enclosing function. The compiler also accepts numeric indices and `self` for instance methods.
   - `ldloc` / `stloc` / `ldloca`: local variable names preceding the block. The compiler also accepts numeric indices.
   - `br`, `brtrue`, `brfalse`, `beq`, `bne.un`, `bgt`, `ble`, ...: labels declared in the same `il` block.
   - `box`, `unbox.any`, `castclass`, `isinst`, `initobj`, `sizeof`, `newarr`: types visible in the file (same resolution as `TypePosition`).
   - `call`, `callvirt`, `newobj`, `ldfld`, `stfld`, `ldsfld`, `stsfld`: member references `Type::Name`, then member names after `::`.
   - `ldc.i4` / `ldc.i8` / `ldc.r4` / `ldc.r8` / `ldstr`: no completion (literal only).

**Hover**: an opcode shows its CIL stack effect and operand kind. Named parameter and local operands show their declared types when resolved; labels show their name.

**Diagnostics**: the parser reports unknown opcodes and missing branch labels at their source spans in the editor. The compiler also checks opcode support, operand resolution, and stack use.

**Highlighting**: The VS Code TextMate grammar scopes inline IL blocks separately and highlights their opcodes, prefixes, labels, member references, literals and comments. The language server additionally emits semantic tokens for mnemonics and symbolic operands.

**Snippet availability**: at statement start in a function body, completion offers `il` and `il -> <Type> { ... }` snippets alongside the statement keywords from `KeywordCompletion`.

## Alternatives

- **External IL/C# helper assembly**: works today, but requires a second project and build step for even a two-instruction helper.
- **Compiler intrinsics for every operation**: cleaner and type-safe for common primitives (such as `sizeof` or `stackalloc`), and still preferred where a real language feature exists, but does not cover one-off or experimental instructions.
- **Raw string form (`il("...")`)**: avoids parser work, but loses syntax highlighting, completion, operand name resolution, and source-line error reporting.
- **`unsafe { il { ... } }` gating**: adds explicit safety framing, but Socordia does not currently have an `unsafe` keyword or modifier.

## Impact

- **Compatibility**: No conflict found in `Socordia.Base` or test fixtures for `il`. Making `il` a reserved keyword is a breaking change for any user code that currently uses `il` as an identifier.
- **Compiler**:
  - `Socordia.CodeAnalysis`: add an `IlStatement` AST node, reserve `il` as a keyword, and add parser rules plus opcode/operand validation.
  - `SocordiaC`: `CompileFunctionsStage` currently passes every method's `Cilica.IR.MethodBody` through `ILGenerator.GenerateCode(def.Body, sequencePoints)`. Emit raw CIL instructions by splicing them into `def.ILBody` after `ILGenerator.GenerateCode` (no new Cilica IR node).
- **LSP**: [LSP support](#lsp-support) adds `IlOpcode` and `IlOperand` caret contexts, mnemonic/prefix/label/parameter/local/type/member completion items, hover for opcodes and operands, semantic tokens for `il` blocks, and entry snippets for `il` and `il -> <Type> { ... }` at statement start. The completion handler identifies IL contexts even in an incomplete buffer.
- **SDK**: no project-file or packaging changes required.
- **Tests**:
  - Arithmetic, branch/label, parameter and local access (`ldarg`/`stloc`).
  - Type, field, method and constructor resolution (`box`, `ldfld`, `call`, `newobj`).
  - Diagnostics for unknown opcodes, missing labels, unresolved members, wrong operand kinds, non-empty stack at block exit, and use in `async`/iterator functions.
  - Verification across a library boundary (normal compiled callers invoke a function implemented with `il`).
  - LSP completion tests: mnemonics and prefixes at instruction start, parameter/local/label operands after `ldarg`/`ldloc`/`br`, type operands after `box`, and member references after `call ...::`.

## Open Questions

None for the initial version. Additional CIL instructions, full control-flow verification and rename inside inline IL are outside its scope.
