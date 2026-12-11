---
'@eventuras/ratio-ui': minor
---

`ChoiceGroup` (beta) is a new form field in `@eventuras/ratio-ui/forms`: a question answered by picking tiles, one of them (`selectionMode="single"`, radios) or any number (`"multiple"`, checkboxes). It is built on React Aria's `RadioGroup` and `CheckboxGroup`, so it has their keyboard handling and takes `name`, `value`, `onChange`, `isRequired`, `isInvalid` and `isReadOnly`.

You put it together from parts. The group takes `ChoiceGroup.Label`, `ChoiceGroup.Description`, `ChoiceGroup.ErrorMessage` and the items, and is a grid, so `className="sm:grid-cols-2"` sets its columns. An item takes `ChoiceGroup.Indicator`, `ChoiceGroup.ItemLabel`, `ChoiceGroup.ItemDescription`, `ChoiceGroup.ItemMeta` (a price, a count) and `ChoiceGroup.ItemStatus`, or any other content. `ItemLabel` names the item, and the other parts are read as its description.

A picked item keeps the reading colour for its text. Its frame and indicator take the primary, and a tone of the primary lies under it: the new `--choice-selected-bg` token, which a theme can set (tabula makes it deeper). The frame and corner are the `--choice-*` tokens that `RadioGroup` and `ToggleButton` tiles use.

An item's `status` (`info`, `success`, `warning`, `error`) is a verdict that shows whether the item is picked or not. It frames the item in the status colour, and a picked item takes the status tone and a filled indicator. With `isReadOnly` that draws a reviewed answer: right, wrong, and the one that was missed. It also draws the leading option of a poll or a time slot that is nearly full. Say the status in words in `ChoiceGroup.ItemStatus`.

```tsx
<ChoiceGroup name="delivery" defaultValue="post">
  <ChoiceGroup.Label>Delivery</ChoiceGroup.Label>
  <ChoiceGroup.Item value="post">
    <ChoiceGroup.Indicator />
    <ChoiceGroup.ItemLabel>By post</ChoiceGroup.ItemLabel>
    <ChoiceGroup.ItemDescription>3 to 5 working days</ChoiceGroup.ItemDescription>
    <ChoiceGroup.ItemMeta>59 kr</ChoiceGroup.ItemMeta>
  </ChoiceGroup.Item>
  <ChoiceGroup.Item value="pickup">
    <ChoiceGroup.Indicator />
    <ChoiceGroup.ItemLabel>Pick up</ChoiceGroup.ItemLabel>
    <ChoiceGroup.ItemMeta>Free</ChoiceGroup.ItemMeta>
  </ChoiceGroup.Item>
</ChoiceGroup>
```

`RadioGroup` and `ToggleButtonGroup` are unchanged.
