# Properties in Assembly Metadata

Status: Implemented\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2026-12-30

## Summary

Socordia emits the accessors of a property, but not the property itself, so the property does not exist in the assembly
metadata. Code that reads the assembly through its metadata, such as LiteDB or C#, sees only the methods `get_X` and
`set_X`. This proposal makes properties visible in the metadata, using the `CreateProperty` support that Cilica added. It also covers named arguments in custom attributes, which Cilica
[PR #22](https://github.com/hez2010/Cilica/pull/22) now encodes.

## Motivation

The classes chapter of the documentation (`learn/src/extended/oop/classes.md`) says that the compiler emits the accessors
without the property. The consequence shows up in the example library: LiteDB maps a class by its public properties. With the
declarations in the chapter, the stored `Title` and `Year` come back empty.

```sc
public class Book {
    prop Id: i32 {
        get;
        set;
    }
    prop Title: string {
        get;
        set;
    }
}
```

Storing a `Book` in LiteDB and reading it back gives a book without a title. The same class read from C# shows no
properties.

## Example Usage

```sc
import LiteDB;

public class Book {
    prop Id: i32 {
        get;
        set;
    }
    prop Title: string {
        get;
        set;
    }
}

func main() {
    let db = LiteDatabase::new("library.db");
    let books = db.GetCollection<Book>("books");
    let book = Book::new();
    book.Title = "Dune";
    books.Insert(book);
    db.Dispose();
}
```

With this proposal the stored document contains `Title`, and reading it back returns the title.

## Definition

```sc
// A property declaration in a class, struct or implement block
prop <Name>: <Type> {
    get <body>;
    set <body>;
}
```

- The compiler calls `TypeDef.CreateProperty` for each property. It registers the property on its declaring type, with the
  getter and setter as accessors.
- The accessors keep their current form, so `get;` and `set;` with a backing field still work.

## Behavior

- Every property is registered on its declaring type in the metadata, with its getter and setter.
- A property with only a getter is registered without a setter.
- Reflection and tools that read properties (LiteDB, C#) see the property and its type.
- Accessors that are not supported produce a compile error, not a silently missing property.

## Named Attribute Arguments

Attributes with named arguments have the same gap. `Utils.Attributes.cs` checks `Name = value` arguments and then skips
the attribute entirely, because Cilica could not write named arguments (`CustomAttrib.EncodeNamedArgs` was not
implemented). A `[Column(Name = "x")]`-style attribute is therefore missing from the assembly, and LiteDB and C# do not
see it.

[Cilica PR #22](https://github.com/hez2010/Cilica/pull/22) (merged 2026-12-30; closes Cilica #11, #13, #14 and #15)
encodes named fields and properties in custom attributes. Once a release contains it, the compiler emits named
arguments as well, and the early return with the `properties.Count > 0` check is removed.

Example:

```sc
public class Book {
    [Column(Name = "book_title")]
    prop Title: string {
        get;
        set;
    }
}
```

With this change the attribute is written with its named property `Name = "book_title"`.

## Alternatives

- Keep the accessors without the property and document it. Rejected: database libraries and C# interop need the property.
- Emit fields with public names. Rejected: fields are not properties, and LiteDB does not map them either (verified with
  `let mut` fields in the example library, where the stored values came back empty).

## Impact

- Compatibility: existing code that reads `get_X` keeps working. The metadata gains properties, nothing is removed.
- Compiler: depends on the Cilica release that contains `TypeDef.CreateProperty`
  ([commit 49a26da](https://github.com/hez2010/Cilica/commit/49a26daca501744973d956b3d52858b015a53b2a), fixes
  [Cilica #18](https://github.com/hez2010/Cilica/issues/18)). The compiler needs to call it and to keep the property
  signature valid. It also depends on the release that contains
  [Cilica PR #22](https://github.com/hez2010/Cilica/pull/22) for named attribute arguments. Remove the
  `properties.Count > 0` early return in `Utils.Attributes.cs` after upgrading.
- LSP and SDK: no change expected in the language, but the SDK output changes, so an SDK version must be released with it.
- Tests needed: a metadata test that reads the property through reflection, and a LiteDB round trip in the example library
  (`learn-solution/Bibliothek`), which stores a title and reads it back.

## Open Questions

- Which Cilica release contains commit 49a26da? Not yet a release: the commit is dated 2026-12-30, the newest Cilica
  release is v0.20.9-preview (2026-12-12), and the commit is on the main branch. The compiler must pin a release that
  contains it before this proposal can be implemented.
- Which release contains PR #22? It is merged (merge commit `6ab38f5`, 2026-12-30) and, like commit 49a26da, is not in
  the newest release v0.20.9-preview. Both fixes must be released before the compiler changes can land.
- Does the existing `prop Name: Type => expr;` form also need a property row, or only the accessor forms with a body?
- The `prop Name: Type { get; set; }` form compiles in a class body with the current compiler (checked in the Bibliothek
  project). Does the proposal also cover the `implement` block form and the `=>` getter form in the same way?
