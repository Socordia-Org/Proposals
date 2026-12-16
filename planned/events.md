# Events

Status: Draft
Area: Language
Author: Socordia Maintainers
Date: 2026-12-16

## Summary

An `event` is a member with a delegate type. Callers subscribe and unsubscribe with `+=` and `-=`, and only the declaring type raises it. Imported .NET events can be subscribed to.

## Motivation

Event-based APIs are common in .NET. Without an event member, a delegate field is publicly readable and can be replaced or invoked by anyone.

## Example Usage

```
public delegate ChangeHandler(value: i32) -> none;

public class Counter {
    public event Changed: ChangeHandler;

    public func Notify(value: i32) {
        self.Changed(value);
    }
}

func subscribe(counter: Counter, handler: ChangeHandler) {
    counter.Changed += handler;
}
```

## Definition

```
event <name>: <delegate type>;
<receiver>.<event> += <handler>;
<receiver>.<event> -= <handler>;
```

## Behavior

- `+=` and `-=` call the CLR accessors `add_Changed` and `remove_Changed` directly. They do not read and write back like a compound assignment.
- The receiver and the handler are each evaluated once, in source order.
- Delegate combination and removal follow .NET, including several subscriptions.
- A static imported event is accessed as `Type::Event`.
- Only the declaring type raises its own field-backed event directly. It reads a snapshot of the stored delegate once. Without subscribers the call does nothing, and its arguments are not evaluated.
- Handlers run synchronously in subscription order. An exception thrown by a handler propagates as with a normal multicast delegate.
- Derived classes raise the event through a provided method when needed.
- Emitted as a real CLR event with `add` and `remove` accessors, matching visibility, and a private backing field.
- Simultaneous subscribe and unsubscribe must not lose updates.
- Imported events are resolved from their metadata without assuming a particular storage or accessor implementation.
- Errors: non-delegate types, incompatible handlers, and raising, reading or assigning the event from outside are reported at the member access.
- Static events, interface events and custom accessors are separate steps.

## Alternatives

A public delegate field. This allows anyone to replace or raise the handlers.

## Impact

- Compiler: a new member kind and accessor generation.
- LSP: completion marks events, offers handlers after `+=` and `-=`, and hover shows the delegate signature.
- Requires named delegate types (see the delegate types proposal).
- Tests: C# subscribes to a Socordia event and the reverse, unsubscribing, multiple subscriptions, raising without subscribers, and forbidden access from outside. A metadata test checks the event entry and accessors.

## Open Questions

- Should a thread-safe subscribe be guaranteed by the language, or left to the accessors?
