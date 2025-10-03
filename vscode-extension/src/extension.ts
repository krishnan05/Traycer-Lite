import * as vscode from 'vscode'
import * as path from 'path'


export function activate(context: vscode.ExtensionContext) {
context.subscriptions.push(
vscode.commands.registerCommand('traycerLite.open', () => {
const panel = vscode.window.createWebviewPanel(
'traycerLite',
'Traycer Lite',
vscode.ViewColumn.One,
{
enableScripts: true,
localResourceRoots: [vscode.Uri.file(path.join(context.extensionPath, '..', 'frontend', 'dist'))]
}
)


const distPathOnDisk = vscode.Uri.file(path.join(context.extensionPath, '..', 'frontend', 'dist'))
const indexHtml = vscode.Uri.joinPath(distPathOnDisk, 'index.html')
panel.webview.html = getWebviewContent(indexHtml, panel.webview)
})
)
}


function getWebviewContent(indexHtml: vscode.Uri, webview: vscode.Webview) {

return `<!doctype html><html><body><h3>Traycer Lite</h3><p>Please build the frontend and place the dist folder next to the extension before running.</p></body></html>`
}


export function deactivate() {}