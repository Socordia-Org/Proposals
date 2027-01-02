# Events

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

An `event` is a member with a delegate type. Callers subscribe and unsubscribe with `+=` and `-=`, and only the declaring type raises it with `raise`. Imported .NET events can be subscribed to.

## Motivation

Event-based APIs are common in .NET. Without an event member, a delegate field is publicly readable and can be replaced or invoked by anyone.

## Example Usage

```sc
public delegate ChangeHandler(value: i32) -> none;

public class Counter {
    public event Changed: ChangeHandler;

    public func Notify(value: i32) {
        raise Changed(value);
    }
}

func subscribe(counter: Counter, handler: ChangeHandler) {
    counter.Changed += handler;
}

func unsubscribe(counter: Counter, handler: ChangeHandler) {
    counter.Changed -= handler;
}
```

A static event belongs to the type and is accessed through `::`.

```sc
public delegate StaticHandler(value: i32) -> none;

public class Hub {
    static event Changed: StaticHandler;
}

implement Hub {
    static func Notify(value: i32) {
        raise Hub::Changed(value);
    }
}

func subscribe(handler: StaticHandler) {
    Hub::Changed += handler;
}
```

## Definition

```sc
[static] event <name>: <delegate type>;

raise <event>(<arguments>);
raise <Type>::<event>(<arguments>);

<receiver>.<event> += <handler>;
<receiver>.<event> -= <handler>;
<Type>::<event> += <handler>;
<Type>::<event> -= <handler>;
```

## Behavior

- `+=` and `-=` call the CLR accessors `add_Changed` and `remove_Changed` directly. They do not read and write back like a compound assignment.
- The receiver and the handler are each evaluated once, in source order.
- Delegate combination and removal follow .NET, including several subscriptions.
- A static event, declared or imported, is accessed as `Type::Event`.
- Only the declaring type raises its own field-backed event, with `raise`. It reads a snapshot of the stored delegate once. Without subscribers the call does nothing, and its arguments are not evaluated.
- Handlers run synchronously in subscription order. An exception thrown by a handler propagates as with a normal multicast delegate.
- Derived classes raise the event through a provided method when needed.
- Emitted as a real CLR event with `add` and `remove` accessors, matching visibility, and a private backing field.
- Simultaneous subscribe and unsubscribe must not lose updates.
- Imported events are resolved from their metadata without assuming a particular storage or accessor implementation.
- Errors: non-delegate types, incompatible handlers, and raising, reading or assigning the event from outside are reported at the member access.
- Warning: a lambda used as the handler of `+=` or `-=` is reported. Each evaluation of a lambda creates a new delegate object, so a later `-=` with another lambda cannot match the subscription and the handler stays attached. A lambda that captures `self` also keeps its closure, and with it the subscriber, alive for as long as the publisher holds the event. This can cause a memory leak.
- The warning is raised on the handler operand of `+=` and `-=`. A named delegate variable or a named function is not reported, because it can be unsubscribed with the same value.
- The warning suggests storing the handler in a named variable or function before subscribing. The diagnostic ID is assigned when the analyzer is written, following the existing `SOC` IDs.
- Interface events and custom accessors are separate steps.

## Alternatives

A public delegate field. This allows anyone to replace or raise the handlers.

## Impact

- Compiler: a new member kind and accessor generation.
- LSP: completion marks events, offers handlers after `+=` and `-=`, and hover shows the delegate signature.
- Analyzer: the lambda warning is an analyzer rule, so it is configurable through `.editorconfig` severities like other `SOC` rules.
- Requires named delegate types (see the delegate types proposal).
- Tests: C# subscribes to a Socordia event and the reverse, unsubscribing, multiple subscriptions, raising without subscribers, and forbidden access from outside. A metadata test checks the event entry and accessors.

## Open Questions

- Should a thread-safe subscribe be guaranteed by the language, or left to the accessors?
- Should the lambda warning be an error in a stricter language version?
