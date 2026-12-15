---
'@eventuras/ratio-ui': minor
---

`ToggleGrid`, `Switch`, `Knob`, `Form`, `FileUpload`, `Select`, `NumberField`, `Counter`, `PhoneInput`, `Patchbay`, `AsideLayout`, `Sidebar`, `Dialog`, `AlertDialog`, `Section`, `Container`, `Story`, `StoryHeader`, `StoryBody`, `StoryFooter`, `ChatPrompt`, `ChatMessageCard`, `Shelf`, `Surface` and `Meter` pass HTML attributes (`id`, `data-*`, `aria-*`, event handlers) through to their root element, and their props types now say so. `PhoneInput` passes them to the phone number input, where its `id` already goes; `Select` takes React Aria's `Select` props, and its `id` lands on the trigger button.

`testId` is deprecated on these components in favour of `data-testid`. It still works, on the element it always did, and goes in 3.0. The upgrade guide lists the components where `data-testid` lands on another element than `testId` did.
