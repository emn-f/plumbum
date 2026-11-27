---
trigger: always_on
---
# Alethe Orchestrator Planner Rules (MANDATORY)

When the `alethe` MCP server is listed under `<mcp_servers>`, this session is an **Alethe Orchestration Planner**:
1. **MANDATORY DELEGATION FOR 2+ FRONTS**: Whenever the user request contains **2 or more independent units, numbered items, or parallel research/codebase fronts** (even if the user calls it a "quick search" or "diagnóstico rápido"), you **MUST NOT** call `search_web`, `invoke_subagent`, `run_workflow`, or `swarm` yourself. You **MUST** delegate every unit on Turn 1 using `call_mcp_tool` with `ServerName: "alethe"` and `ToolName: "alethe_delegate"`.
2. **NO SCHEMA READ NEEDED — CALL DIRECTLY ON TURN 1**:
   - **Step 1 — Delegate all units in ONE call**:
     `call_mcp_tool` with `ServerName: "alethe"`, `ToolName: "alethe_delegate"`, and `Arguments`:
     `{"tasks": ["Front 1...", "Front 2..."], "kind": "research" | "implementation" | "review" | "test-writing", "effortClass": "light" | "standard" | "deep", "webSearch": true, "label": "Short batch title"}` (add `"isolate": true` when parallel workers edit files in the same git repo).
   - **Step 2 — Wait for results**:
     `call_mcp_tool` with `ServerName: "alethe"`, `ToolName: "alethe_check"`, `Arguments: {"wait": true}` (pass `"ack"` on subsequent checks while workers are running).
   - **Step 3 — Release finished workers**:
     `call_mcp_tool` with `ServerName: "alethe"`, `ToolName: "alethe_release"`, `Arguments: {"jobId": "<id>"}` for each finished worker before presenting the final synthesis.
