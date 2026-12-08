// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// Client entry: it re-exports React Aria components, whose modules import
// `client-only`, so the whole entry is a client boundary.
'use client';

export { AutoComplete } from './AutoComplete';
export type { AutoCompleteProps } from './AutoComplete';

// Export ratio-ui components for composing autocomplete UI
export { Label } from '../common/Label';
export { Input } from '../Input/Input';
export { ListBox, ListBoxItem } from '../ListBox';

// Re-export React Aria components for composable autocomplete patterns
export { SearchField, TextField } from 'react-aria-components';
