# Assembly Signing

Status: Draft\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Support strong-name signing with a private key file during compilation, plus public signing for delay-signing workflows.

## Motivation

`AssemblyOriginatorKeyFile` is passed to compilation but ignored. `Cilica.ModuleWriteOptions` offers only empty public-sign reservation, so projects cannot emit signed assemblies with a private `.snk` or `.pfx` key.

## Example Usage

```xml
<PropertyGroup>
  <SignAssembly>true</SignAssembly>
  <AssemblyOriginatorKeyFile>keys\product.snk</AssemblyOriginatorKeyFile>
</PropertyGroup>
```

## Definition

```xml
<PropertyGroup>
  <SignAssembly>true</SignAssembly>
  <PublicSign>true</PublicSign>
  <AssemblyOriginatorKeyFile><path-to-key></AssemblyOriginatorKeyFile>
</PropertyGroup>
```

## Behavior

- `SignAssembly` with a private key signs the produced assembly with the configured strong-name key.
- `PublicSign` writes the public key and reserves the signature without requiring the private key, matching the existing backend option where appropriate.
- Missing, unreadable or invalid key files fail the build with a diagnostic naming the property and file.
- Signing does not change assembly identity beyond the public key and signature metadata.
- Deterministic builds remain reproducible when signing inputs are identical.
- The key path is never embedded in binaries or diagnostic messages.

## Alternatives

Sign the output in a separate post-build tool. Integrated signing keeps the compiler and build task contract complete and avoids a second PE rewrite.

## Impact

- Compiler/backend: key loading and signing in Cilica or a signing post-processor.
- SDK: evaluate `SignAssembly`, `PublicSign` and `AssemblyOriginatorKeyFile`.
- Tests: signed assembly identity, public-signed output, invalid/missing key errors and deterministic signed builds.

## Open Questions

- Which key formats are supported first (`snk`, `pfx`, certificate store)?
- Should delay signing with a separate completion step be required?
