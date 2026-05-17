import { ClineCore } from "@cline/sdk";

export const callCline = async (query, workspaceRoot) => {
    const cline = await ClineCore.create({
        clientName: "my-app",
        backendMode: "auto",
    });
    const session = await cline.start({
        prompt: query,
        config: {
            providerId: "ollama",
            // Note: If you continue facing issues, consider upgrading to 14b or 32b
            modelId: "qwen2.5-coder:7b",
            apiKey: "dummy",
            // FIX: Removed the negative JSON constraint. Added explicit tool-calling directives.
            systemPrompt: `You are an expert coding assistant. The absolute workspace root path is ${workspaceRoot}. 
You have access to tools. To execute a tool, you MUST use the native function calling API. 
Do not write out your tool calls as raw text, JSON blocks, or markdown. 
ALWAYS use absolute paths constructed from the workspace root (e.g., ${workspaceRoot}/agent.js) when reading or editing files.`,
            cwd: workspaceRoot,
            workspaceRoot: workspaceRoot,
            enableTools: true,
            enableSpawnAgent: false,
            enableAgentTeams: false,
            toolPolicies: {
                read_files: { autoApprove: true },
                search_codebase: { autoApprove: true },
                run_commands: { autoApprove: false },
                editor: { autoApprove: false },
            },
        },
    });
    console.log("Session started. Result:", session);
    return session.result;
}