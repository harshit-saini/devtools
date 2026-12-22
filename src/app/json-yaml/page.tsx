"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, Clipboard, Eraser, FileJson } from "lucide-react";
import ToolFullscreenButton from "@/components/ToolFullscreenButton";
import { useToolFullscreen } from "@/components/useToolFullscreen";
import { jsonToYaml, yamlToJson } from "@/lib/yaml";
import { useDebouncedLocalStorageState } from "@/lib/useLocalStorageState";
import styles from "./tool.module.css";

const DIRECTIONS = {
  "json-to-yaml": {
    from: "JSON",
    to: "YAML",
    key: "devtools.jsonYaml.input",
    sample: '{\n  "name": "theme",\n  "colors": ["#111827", "#60a5fa"]\n}',
    convert: jsonToYaml,
  },
  "yaml-to-json": {
    from: "YAML",
    to: "JSON",
    key: "devtools.jsonYaml.yamlInput",
    sample: 'name: theme\ncolors:\n  - "#111827"\n  - "#60a5fa"',
    convert: yamlToJson,
  },
} as const;

type Direction = keyof typeof DIRECTIONS;

export default function Page() {
  const { containerRef, isFullscreen, fullscreenSupported, toggleFullscreen } = useToolFullscreen<HTMLDivElement>();
  const [direction, setDirection] = useState<Direction>("json-to-yaml");
  const { from, to, sample, convert: convertText } = DIRECTIONS[direction];
  // Initial state intentionally matches what the server renders (the sample, not localStorage) so
  // hydration never mismatches; the saved value is restored once after mount.
  const json = useDebouncedLocalStorageState<string>(
    DIRECTIONS["json-to-yaml"].key, DIRECTIONS["json-to-yaml"].sample, (raw) => raw, 400,
  );
  const yaml = useDebouncedLocalStorageState<string>(
    DIRECTIONS["yaml-to-json"].key, DIRECTIONS["yaml-to-json"].sample, (raw) => raw, 400,
  );
  const [input, setInput] = direction === "json-to-yaml" ? json : yaml;
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) {
      return;
    }

    const timeoutId = window.setTimeout(() => setNotice(""), 1600);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  const stats = useMemo(() => ({ input: input.length, output: output.length }), [input.length, output.length]);

  const convert = () => {
    try {
      setOutput(convertText(input));
      setError("");
      setNotice(`Converted to ${to}`);
    } catch (convertError) {
      const detail = convertError instanceof Error ? convertError.message.split("\n")[0] : "";
      setOutput("");
      setNotice("");
      setError(`Invalid ${from}. ${detail}`.trim());
    }
  };

  const switchDirection = () => {
    setDirection(direction === "json-to-yaml" ? "yaml-to-json" : "json-to-yaml");
    setOutput("");
    setError("");
  };

  const loadSample = () => {
    setInput(sample);
    setOutput("");
    setError("");
    setNotice("Sample loaded");
  };

  const clearAll = () => {
    setInput("");
    setOutput("");
    setError("");
  };

  const copyValue = async (value: string, label: string) => {
    if (!value) {
      setNotice(`No ${label.toLowerCase()} to copy`);
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setNotice(`${label} copied`);
    } catch {
      setNotice("Clipboard copy failed");
    }
  };

  return (
    <div ref={containerRef} className={`${styles.container} pageShell animate-enter ${isFullscreen ? "toolFullscreen" : ""}`}>
      <header className="toolHeader">
        <div className="toolTitleRow">
          <span className="toolIconBadge"><FileJson size={20} /></span>
          <div>
            <h1 className="toolTitle">JSON / YAML Converter</h1>
            <p className="toolSubtitle">Convert between JSON and YAML locally in your browser.</p>
          </div>
        </div>
        <div className={styles.actions}>
          <ToolFullscreenButton isFullscreen={isFullscreen} onToggle={toggleFullscreen} supported={fullscreenSupported} />
          <button className="btn btnSecondary" onClick={convert}>Convert to {to}</button>
          <button className="btn btnSecondary" onClick={switchDirection}><ArrowRightLeft size={14} />Switch to {to} → {from}</button>
          <button className="btn btnSecondary" onClick={loadSample}>Load sample</button>
          <button className="btn btnDanger" onClick={clearAll}><Eraser size={14} />Clear</button>
        </div>
      </header>

      <div className="toolMetaRow">
        <span className="statusChip">Input chars: {stats.input}</span>
        <span className="statusChip">Output chars: {stats.output}</span>
        {error && <span className={styles.errorChip}>{error}</span>}
        {notice && <span className={styles.notice}>{notice}</span>}
        <span role="status" aria-live="polite" className={styles.srOnly}>
          {error || notice}
        </span>
      </div>

      <section className={styles.grid}>
        <article className={`${styles.card} panel`}>
          <div className={styles.cardHead}>
            <h2>{from} Input</h2>
            <button className="btn btnSecondary" onClick={() => copyValue(input, `${from} input`)}><Clipboard size={15} />Copy</button>
          </div>
          <textarea
            className={styles.textarea}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={`Paste ${from} here...`}
            aria-label={`${from} input`}
            spellCheck={false}
          />
        </article>

        <article className={`${styles.card} panel`}>
          <div className={styles.cardHead}>
            <h2>{to} Output</h2>
            <button className="btn btnSecondary" onClick={() => copyValue(output, `${to} output`)}><Clipboard size={15} />Copy</button>
          </div>
          <textarea className={styles.textarea} value={output} readOnly placeholder={`Converted ${to} appears here...`} aria-label={`${to} output`} spellCheck={false} />
        </article>
      </section>
    </div>
  );
}
