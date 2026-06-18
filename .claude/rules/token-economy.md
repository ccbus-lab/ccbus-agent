# Token / Credit Economy Rules

Minimizing LLM spend is a first-class goal. The MCP tools are deterministic and
free; LLM calls are not. Prefer code over reasoning.

1. **Do the work in tools, not in the model.** Address prediction, fee lookup,
   encoding, gas estimation, and execution all live in the `ccbus` MCP server.
   Call the tool; do not re-derive its output in prose.
2. **Don't re-read what a tool already returned.** Tool results are structured
   JSON — quote them, don't recompute or re-explain field by field.
3. **Batch reads.** When you need several on-chain facts, prefer a single tool
   call that returns them together over many small ones.
4. **Reserve reasoning for genuine ambiguity:** which token template fits a
   user's goal, liquidity strategy, risk trade-offs, parameter sanity. Routine
   execution should not consume reasoning.
5. **Cheap path first.** Use read/quote tools (no key, no gas) to answer "what
   would happen" questions. Only escalate to a write when the user wants to act.
6. **Avoid spawning subagents for things a tool does.** A subagent is a fresh,
   expensive context. Use one only when the user asks, or for genuinely
   open-ended research the tools can't cover.
