# Proxy Mixin

Status: In Progress\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2027-01-02

## Summary

Add a BaseLib mixin that implements an interface by forwarding calls to a named inner object. Host implementations can
override selected methods, properties or events while the mixin supplies the remaining members.

## Motivation

Wrappers, decorators and access-control proxies repeat the same forwarding boilerplate. A proxy mixin removes that
boilerplate while keeping custom behavior in the host type.

For example, a logging repository should implement `IRepository`, forward `Find` and `Count`, and replace `Save` with
its own logged implementation.

## Example Usage

```sc
interface IRepository
{
    func Find(id: i32) -> i32;
    func Count() -> i32;
    prop Name: i32 { get; set; }
}

class LoggingRepository includes Proxy<IRepository>(Inner)
{
    let Inner: IRepository;

    func Save(id: i32) -> i32
    {
        println("saving " + id);
        return id;
    }

    func Find(id: i32) -> i32
    {
        println("finding " + id);
        return Inner.Find(id);
    }
}
```

`Inner` is the named field the mixin forwards through. `Find` is overridden explicitly, while `Count` and `Name` can be
generated as forwarding members.

## Definition

```sc
class <type> includes Proxy<TInterface>(<inner-field>) { ... }

<interface-member> ::= <method-signature> | <property-declaration> | <event-declaration>
```

`TInterface` is an interface type. `<inner-field>` names a field whose type implements `TInterface`. The mixin implements
the interface on the host type.

## Behavior

- The mixin generates forwarding implementations for ordinary methods and properties declared on `TInterface`.
- A method with the same name and parameter types in the host suppresses its generated forwarding method.
- A property with the same name in the host suppresses its generated getter and setter forwarding.
- An event with the same name in the host suppresses generated event forwarding.
- A generated method forwards positional arguments unchanged and returns the inner result. A `none` result is forwarded
  for its side effect.
- A generated getter reads `inner.<name>` and a generated setter writes `inner.<name> = value`.
- A member with more than one parameter is reported only when the initial proxy implementation has no general overload
  mapping. All overload signatures must remain distinguishable.
- An event is forwarded through `add_<name>` and `remove_<name>` accessors, or uses an explicit host event when one is
  supplied.
- Unsupported interface shapes, unknown inner fields, non-interface `TInterface` values and incompatible field types
  are compile-time errors.
- Forwarding is resolved statically; no reflection or dynamic dispatch table is required.

## Alternatives

- **ForwardingDecorator**: same forwarding goal, but with no explicit interface implementation model or override policy.
- **ObjectAdapter**: maps a source contract to a different target contract. `Proxy` preserves the same interface and
  primarily adds forwarding plus overrides.
- **Manual wrapper**: most flexible, but repeats every interface member and can diverge as the interface changes.

## Impact

- Standard Library: opt-in `Proxy<TInterface>(inner)` mixin.
- Compiler: generic interface reflection, forwarded methods/properties/events, host override detection and diagnostics.
- LSP: completion and hover show generated forwarding members and their inner targets.
- Tests: methods, properties, events, custom overrides, overloads, unknown fields, incompatible inner types and interface
  implementation completeness.

## Open Questions

- Should event forwarding be included in the first implementation or explicitly gated behind the compiler event work?
- Should properties use setter forwarding, getter forwarding or both, based on the interface declaration?
- Can the inner field be immutable, mutable or either?
- Should `Proxy` allow interfaces with static abstract members or default interface methods?
