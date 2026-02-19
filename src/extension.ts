import * as vscode from 'vscode';
const prettier = require("prettier");
const phpPlugin = require("@prettier/plugin-php");

let uploadStatusBar: vscode.StatusBarItem;

export function activate(ctx: vscode.ExtensionContext) {
  console.log('NecessityVSC: Prettier Engine Fixed (Async WaitUntil)');

  // --- UI ELEMENTS ---
  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  statusBar.show();
  uploadStatusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 99);
  uploadStatusBar.show();

  ctx.subscriptions.push(
    statusBar, uploadStatusBar,
    vscode.commands.registerCommand("necessity-vsc.reload", () => vscode.commands.executeCommand("workbench.action.restartExtensionHost")),
    vscode.commands.registerCommand("necessity-vsc.open_settings", () => vscode.commands.executeCommand("workbench.action.openSettings", "@ext:andriy063.necessity-vsc")),

    // --- 1. SINGLE LINE COMMAND ---
    vscode.commands.registerCommand("necessity-vsc.formatSelectionSingleLine", () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      const selection = editor.selection;
      if (selection.isEmpty) return;
      const text = editor.document.getText(selection);
      // Замінює будь-які whitespace (в т.ч. переноси) на 1 пробіл
      const singleLineText = text.replace(/\s*[\r\n]+\s*/g, ' ').trim();
      editor.edit(editBuilder => editBuilder.replace(selection, singleLineText));
    }),

    // --- 2. REDUCE SPACES COMMAND (НОВЕ) ---
    // Замінює 2+ пробілів на 1. Не чіпає переноси рядків та таби.
    vscode.commands.registerCommand("necessity-vsc.reduceSelectionSpaces", () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      const selection = editor.selection;
      if (selection.isEmpty) return;

      const text = editor.document.getText(selection);

      // Regex: / {2,}/g -> шукає 2 або більше ПРОБІЛІВ (не \s, щоб не вбити ентери)
      const reducedText = text.replace(/ {2,}/g, ' ');

      editor.edit(editBuilder => editBuilder.replace(selection, reducedText));
    }),

    // --- 3. SEARCH COUNTER ---
    vscode.window.onDidChangeTextEditorSelection(event => {
      const text = event.textEditor.document.getText(event.textEditor.selection);
      if (text && !text.includes('\n') && text.length > 0) {
        const escapedText = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const count = (event.textEditor.document.getText().match(new RegExp(escapedText, 'g')) || []).length;
        statusBar.text = `$(search) '${text}': ${count}`;
      } else {
        statusBar.text = '';
      }
    }),

    // --- 4. PRETTIER FORMATTING ENGINE ---
    vscode.workspace.onWillSaveTextDocument(event => {
      const config = vscode.workspace.getConfiguration('necessity-vsc.config');
      if (config.get('no_format_on_save')) return;

      const doc = event.document;
      const ext = doc.fileName.split('.').pop() || '';
      const allowedExts = config.get<string[]>('allowed_extensions') || [];

      if (!allowedExts.includes(ext)) return;

      const formattingPromise = async (): Promise<vscode.TextEdit[]> => {
        const originalText = doc.getText();
        let parser = '';
        let plugins: any[] = [];

        if (ext === 'js') {
          parser = 'babel';
        } else if (ext === 'html') {
          parser = 'html';
        } else if (ext === 'php') {
          parser = 'php';
          plugins = [phpPlugin];
        } else {
          return [];
        }

        try {
          const formattedText = await prettier.format(originalText, {
            parser: parser,
            plugins: plugins,
            useTabs: true,
            tabWidth: 4,
            singleQuote: true,
            printWidth: 1000,
            trailingComma: "none",
            bracketSpacing: false,
            phpVersion: '8.0',
            braceStyle: '1tbs'
          });

          if (formattedText !== originalText) {
            const fullRange = new vscode.Range(
              doc.positionAt(0),
              doc.positionAt(originalText.length)
            );
            return [vscode.TextEdit.replace(fullRange, formattedText)];
          }
        } catch (e) {
          console.error(`Prettier formatting failed for ${doc.fileName}:`, e);
          return [];
        }
        return [];
      };

      event.waitUntil(formattingPromise());
    })
  );
}

export function deactivate() { }