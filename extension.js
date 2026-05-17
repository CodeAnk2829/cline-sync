import * as vscode from 'vscode';
import express from 'express';
import cors from 'cors';
import { callCline } from './cline-core.js';
import { get } from 'node:http';

let server;

class MyUriHandler {
	// This function will get run when something redirects to VS Code
	// with your extension id as the authority.
	/**
	 * @param {vscode.Uri} uri
	 * @returns {vscode.ProviderResult<void>}
	 */
	handleUri(uri) {
		let message = "Handled a Uri!";
		if (uri.query) {
			message += ` It came with this query: ${uri.query}`;
		}
		vscode.window.showInformationMessage(message);
	}
}

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed

/**
 * @param {vscode.ExtensionContext} context
 */
export function activate(context) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "cline-sync" is now active!');

	// Start local API server using Express
	const app = express();
	
	// Enable CORS and JSON body parsing
	app.use(cors());
	app.use(express.json());

	app.get('/api/cline', (req, res) => {
		res.json({ status: 'Cline Sync API is running' });
	});

	app.post('/api/cline', async (req, res) => {
		try {
			const query = req.body.query;
			
			if (!query) {
				res.status(400).json({ error: 'Query is required in request body' });
				return;
			}

			const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? context.extensionUri.fsPath;
			if (!workspaceRoot) {
				res.status(500).json({ error: 'No workspace folder open' });
				return;
			}

			const getResponse = await callCline(query, workspaceRoot);
	
			res.json({ result: getResponse });
		} catch (error) {
			console.error('API Error:', error);
			res.status(500).json({ error: error.message || String(error) });
		}
	});

	const PORT = 37333;
	server = app.listen(PORT, () => {
		console.log(`Cline Sync API server listening on http://localhost:${PORT}`);
	});

	// Register server cleanup on deactivate
	context.subscriptions.push({
		dispose: () => {
			if (server) {
				server.close();
			}
		}
	});

	context.subscriptions.push(vscode.window.registerUriHandler(new MyUriHandler()));
}

// This method is called when your extension is deactivated
export function deactivate() {
	if (server) {
		server.close();
	}
}
