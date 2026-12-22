// Runs one notebook cell. Served as a file, not a blob: URL, so that next.config.ts can allow eval
// here through this response's own Content-Security-Policy and keep it blocked on every page.
self.onmessage = (event) => {
  const code = event.data.code;
  const logs = [];
  console.log = (...args) => {
    logs.push(args.map((arg) => (typeof arg === "string" ? arg : JSON.stringify(arg))).join(" "));
  };

  try {
    const result = (0, eval)(code);
    const resultText = typeof result === "undefined" ? "undefined" : JSON.stringify(result, null, 2);
    self.postMessage({ ok: true, output: [...logs, "Result: " + resultText].join("\n") });
  } catch (error) {
    self.postMessage({
      ok: false,
      output: logs.join("\n"),
      error: error instanceof Error ? error.message : "Unknown runtime error",
    });
  }
};
