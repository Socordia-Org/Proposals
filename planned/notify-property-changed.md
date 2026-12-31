# NotifyPropertyChanged Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Add a `NotifyPropertyChanged` mixin to `Socordia.Base.Mixins` so Socordia classes can participate in .NET data binding without repeating notification boilerplate.

## Motivation

A view model needs to implement `INotifyPropertyChanged` and consistently compare, assign, and notify in each observable setter. Missing any step can leave the UI stale or cause unnecessary updates.

## Example Usage

```sc
import Socordia.Base.Mixins;

class ProfileViewModel includes NotifyPropertyChanged {
    // The DisplayName setter opts in by calling:
    // self.SetProperty(ref displayName, value, "DisplayName");
}
```

### Additional Example

A .NET consumer subscribes to the event. The repeated assignment does not raise a second notification if the setter uses the helper.

```csharp
viewModel.PropertyChanged += (_, e) => Console.WriteLine(e.PropertyName);
viewModel.DisplayName = "Ada";
viewModel.DisplayName = "Ada";
```

## Definition

```sc
class <type> includes NotifyPropertyChanged { ... }
```

The mixin implements `System.ComponentModel.INotifyPropertyChanged`, exposes its `PropertyChanged` event, and provides a protected `SetProperty<T>` helper that takes a backing field by reference, the new value, and the property name.

## Behavior

- Only setters that call `SetProperty` participate. Direct field assignments and other setters are not rewritten.
- Compare the old and new values using `EqualityComparer<T>.Default`. If they compare equal, leave the field unchanged and do not raise an event.
- Otherwise, assign the new value and synchronously raise one `PropertyChanged` event on the calling thread, with the instance as sender and the supplied property name in the event arguments.
- Dependent properties and in-place changes to objects stored in a property do not generate notifications automatically.

## Alternatives

- Implement the interface manually in each class. This is flexible but repeats the same setter logic.
- Rewrite selected setters automatically. This avoids an explicit helper call but requires a way to select setters and preserve their existing logic.

## Impact

- Compatibility: opt-in for classes; no change to existing setters or to classes that do not include the mixin.
- Compiler and LSP: prefer existing mixin expansion and member discovery. As with `Freezable`, use an explicit helper rather than assuming a mixin can intercept assignments.
- SDK: no new configuration is proposed.
- Tests: subscribe through the .NET interface; verify the sender, property name, updated value inside the handler, and that equal values and direct backing-field writes do not notify.

## Open Questions

- Can the helper infer the property name from the setter using existing compiler support, or should it remain explicit?
- Should the mixin expose a separate protected method to notify dependent properties?
- How should the mixin compose with a base class that already implements `INotifyPropertyChanged`?
