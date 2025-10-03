"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const path = require("path");
function activate(context) {
    context.subscriptions.push(vscode.commands.registerCommand('traycerLite.open', () => {
        const panel = vscode.window.createWebviewPanel('traycerLite', 'Traycer Lite', vscode.ViewColumn.One, {
            enableScripts: true,
            localResourceRoots: [vscode.Uri.file(path.join(context.extensionPath, '..', 'frontend', 'dist'))]
        });
        const distPathOnDisk = vscode.Uri.file(path.join(context.extensionPath, '..', 'frontend', 'dist'));
        const indexHtml = vscode.Uri.joinPath(distPathOnDisk, 'index.html');
        panel.webview.html = getWebviewContent(indexHtml, panel.webview);
    }));
}
function getWebviewContent(indexHtml, webview) {
    // A simple approach: read the index.html file and replace paths. But reading file sync is omitted here for brevity.
    // For a robust extension, read the built index.html and rewrite asset URLs to webview URIs.
    return `<!doctype html><html><body><h3>Traycer Lite</h3><p>Please build the frontend and place the dist folder next to the extension before running.</p></body></html>`;
}
function deactivate() { }
//# sourceMappingURL=extension.js.map