export interface SandboxResult {
  output: string
  error?: string
}

const WORKER_TIMEOUT_MS = 2000

const WORKER_SOURCE = `
self.onmessage = function (e) {
  const code = e.data && typeof e.data.code === "string" ? e.data.code : "";
  const logs = [];
  const formatArg = (a) => {
    if (typeof a === "object" && a !== null) {
      try { return JSON.stringify(a); } catch { return String(a); }
    }
    return String(a);
  };
  const origLog = console.log;
  const origWarn = console.warn;
  const origError = console.error;
  console.log = (...args) => logs.push(args.map(formatArg).join(" "));
  console.warn = (...args) => logs.push(args.map(formatArg).join(" "));
  console.error = (...args) => logs.push(args.map(formatArg).join(" "));
  try {
    const result = (0, eval)(code);
    if (result !== undefined) logs.push(formatArg(result));
    self.postMessage({ output: logs.join("\\n") });
  } catch (err) {
    self.postMessage({ output: "", error: err && err.message ? err.message : String(err) });
  } finally {
    console.log = origLog;
    console.warn = origWarn;
    console.error = origError;
  }
};
`

/**
 * Run JavaScript in a sandboxed Web Worker (no DOM, storage, or cookie access)
 * with a hard execution timeout to guard against infinite loops.
 */
export function runSandboxedJsAsync(code: string): Promise<SandboxResult> {
  return new Promise((resolve) => {
    const blob = new Blob([WORKER_SOURCE], { type: "application/javascript" })
    const workerUrl = URL.createObjectURL(blob)
    const worker = new Worker(workerUrl)
    URL.revokeObjectURL(workerUrl)

    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      worker.terminate()
      resolve({
        output: "",
        error: "Execution timed out (2000ms limit — possible infinite loop)",
      })
    }, WORKER_TIMEOUT_MS)

    worker.onmessage = (event) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      worker.terminate()
      const data = event.data as { output?: string; error?: string }
      resolve({
        output: data?.output ?? "",
        error: data?.error,
      })
    }

    worker.onerror = (event) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      worker.terminate()
      resolve({
        output: "",
        error: event.message || "Execution error",
      })
    }

    worker.postMessage({ code })
  })
}

/**
 * Synchronous fallback used only in non-Worker environments (e.g., jsdom tests).
 */
export function runSandboxedJsSync(code: string): SandboxResult {
  const logs: string[] = []
  const origLog = console.log
  console.log = (...args: unknown[]) => {
    logs.push(args.map((a) => String(a)).join(" "))
  }
  try {
    const result = (0, eval)(code)
    if (result !== undefined) logs.push(String(result))
    return { output: logs.join("\n") }
  } catch (err) {
    return {
      output: "",
      error: err instanceof Error ? err.message : String(err),
    }
  } finally {
    console.log = origLog
  }
}
