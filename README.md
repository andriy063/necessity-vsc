# NecessityVSC

A lightweight VS Code helper extension that combines text utilities and safe code formatting.

## Key Features

### 1. Smart Formatting (Format on Save)
Automatically formats code on save using the **Prettier** engine (with integrated `@prettier/plugin-php`).
* **Languages:** PHP, JavaScript, HTML.
* **Style:**
    * Uses Tabs for indentation.
    * K&R brace style (opening brace on the same line).
    * Safe PHP tag handling (guarantees logic integrity).
* **Safety:** Uses AST parsing instead of Regular Expressions, ensuring code validity.

### 2. Text Tools (Context Menu)
Available via right-click (`Context Menu -> Format`):
* **Format to Single Line:** Converts the selected fragment into a single line (removes newlines and extra indentation).
* **Reduce Multiple Spaces:** Replaces 2 or more consecutive spaces with a single space (preserves newlines and tabs).

### 3. Analytics (Status Bar)
* **Search Counter:** Displays the number of occurrences of the selected text within the current document.

## Configuration

Manage behavior via `settings.json`:

```json
"necessity-vsc.config": {
  "no_format_on_save": false,
  "allowed_extensions": [
    "js",
    "html",
    "php"
  ]
}
```

## Requirements

The extension is self-contained. The prettier and @prettier/plugin-php libraries are bundled with the build.