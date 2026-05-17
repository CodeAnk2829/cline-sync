import assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Test Suite', () => {
	vscode.window.showInformationMessage('Start all tests.');

	test('API test', async () => {
		// Wait for the server to start (it starts on activation)
		// It activates on onStartupFinished, but since we are running tests,
		// we might need to manually trigger activation.
		const ext = vscode.extensions.getExtension('undefined_publisher.cline-sync');
		if (!ext.isActive) {
			await ext.activate();
		}
		
		// Make a request to our express server
		const response = await fetch('http://localhost:37333/api/cline');
		const json = await response.json();
		assert.strictEqual(json.status, 'Cline Sync API is running');
	});
});

