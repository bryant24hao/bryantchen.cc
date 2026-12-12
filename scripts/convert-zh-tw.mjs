/**
 * One-shot converter: content/zh → content/zh-tw (Taiwan Traditional).
 * Protects code fences, inline code, URLs, image paths, and frontmatter keys/dates.
 *
 * Requires: pnpm add -D opencc-js && node scripts/convert-zh-tw.mjs
 * Generated files under content/zh-tw/ are committed and maintained independently.
 */
import fs from "fs";
import path from "path";
import OpenCC from "opencc-js";

const converter = OpenCC.Converter({ from: "cn", to: "twp" });

const ROOT = path.join(process.cwd(), "content");
const SRC = path.join(ROOT, "zh");
const DEST = path.join(ROOT, "zh-tw");

/** Extra Taiwan lexicon tweaks OpenCC may miss in this corpus */
const EXTRA_REPLACEMENTS = [
  [/博客/g, "部落格"],
  [/缺省/g, "預設"],
  [/视频/g, "影片"],
  [/視頻/g, "影片"],
  [/人工智能/g, "人工智慧"],
  [/编程/g, "程式設計"],
  [/編程/g, "程式設計"],
  [/代码/g, "程式碼"],
  [/代碼/g, "程式碼"],
  [/反馈/g, "回饋"],
  [/反饋/g, "回饋"],
  [/异步/g, "非同步"],
  [/異步/g, "非同步"],
  [/缓存/g, "快取"],
  [/緩存/g, "快取"],
  [/粘贴/g, "貼上"],
  [/粘貼/g, "貼上"],
  // OpenCC twp expands 扩展 → 擴充套件 even when it means "extensible"
  [/易擴充套件/g, "易擴充"],
  [/可擴充套件/g, "可擴充"],
  [/擴充套件性/g, "擴充性"],
  // Taiwan preferred vocabulary
  [/運營/g, "營運"],
  [/运营/g, "營運"],
  [/賬號/g, "帳號"],
  [/账号/g, "帳號"],
  [/釋出/g, "發布"],
  [/移动端/g, "行動端"],
  [/移動端/g, "行動端"],
  [/硅谷/g, "矽谷"],
];

/** Bare URL: stop before whitespace, markdown delimiters, or any non-ASCII (CJK/punct). */
const BARE_URL_RE =
  /https?:\/\/[A-Za-z0-9\-._~:/?#\[\]@!$&'*+,;=%]+/g;

function rewriteSiteZhLinks(url) {
  return url
    .replace(/https:\/\/bryantchen\.cc\/zh\//g, "https://bryantchen.cc/zh-tw/")
    .replace(/^\/zh\//g, "/zh-tw/");
}

function protectSegments(text) {
  const slots = [];
  const stash = (match, { rewriteLink = false } = {}) => {
    const key = `\u0000P${slots.length}\u0000`;
    slots.push(rewriteLink ? rewriteSiteZhLinks(match) : match);
    return key;
  };

  let out = text;
  // fenced code — never rewrite internals
  out = out.replace(/```[\s\S]*?```/g, (m) => stash(m));
  // inline code — never rewrite internals
  out = out.replace(/`[^`\n]+`/g, (m) => stash(m));
  // markdown images / links: convert label outside; rewrite URL if site /zh/
  // [label](url) or [label](url "title")
  out = out.replace(
    /(!?\[)([^\]]*)(\]\()([^)\s]+)(?:\s+"([^"]*)")?(\))/g,
    (_, open, label, mid, url, title, close) => {
      const urlKey = stash(url, { rewriteLink: true });
      const convertedLabel = label; // converted later with whole text
      if (title) {
        // leave title convertible: put it back as plain text after URL
        return `${open}${convertedLabel}${mid}${urlKey} "${title}"${close}`;
      }
      return `${open}${convertedLabel}${mid}${urlKey}${close}`;
    }
  );
  // bare URLs — ASCII-only path so trailing CJK / Chinese punctuation is not swallowed
  out = out.replace(BARE_URL_RE, (m) => {
    // Trim trailing ASCII punctuation that is usually prose, not part of the URL
    const trimmed = m.replace(/[.,;:!?]+$/g, "");
    return stash(trimmed, { rewriteLink: true }) + m.slice(trimmed.length);
  });
  // absolute asset paths
  out = out.replace(
    /\/(?:images|talk|resume)\/[A-Za-z0-9\-._~/%]+/g,
    (m) => stash(m)
  );

  return { text: out, slots };
}

function restoreSegments(text, slots) {
  return text.replace(/\u0000P(\d+)\u0000/g, (_, i) => slots[Number(i)]);
}

function convertChinese(text) {
  let converted = converter(text);
  for (const [re, to] of EXTRA_REPLACEMENTS) {
    converted = converted.replace(re, to);
  }
  return converted;
}

function convertText(text) {
  const { text: protectedText, slots } = protectSegments(text);
  // Rewrite prose site paths /zh/ → /zh-tw/ only in unprotected regions
  let withLinks = protectedText.replace(
    /(^|[^a-zA-Z0-9\u0000/-])\/zh\//g,
    "$1/zh-tw/"
  );
  withLinks = withLinks.replace(
    /https:\/\/bryantchen\.cc\/zh\//g,
    "https://bryantchen.cc/zh-tw/"
  );
  const converted = convertChinese(withLinks);
  return restoreSegments(converted, slots);
}

function convertTagValue(tag) {
  if (typeof tag !== "string") return tag;
  if (!/[\u4e00-\u9fff]/.test(tag)) return tag;
  return convertChinese(tag);
}

function convertFrontmatter(fm) {
  const lines = fm.split("\n");
  const out = [];
  let inTags = false;

  for (const line of lines) {
    if (/^tags:\s*$/.test(line)) {
      inTags = true;
      out.push(line);
      continue;
    }

    // inline tags: tags: ["独立开发", "运营"]
    const inlineTags = line.match(/^tags:\s*\[(.*)\]\s*$/);
    if (inlineTags) {
      const inner = inlineTags[1];
      const parts = [];
      const re = /"([^"]*)"|'([^']*)'|([^,\s][^,]*)/g;
      let m;
      while ((m = re.exec(inner))) {
        const raw = (m[1] ?? m[2] ?? m[3]).trim();
        if (!raw) continue;
        parts.push(JSON.stringify(convertTagValue(raw)));
      }
      out.push(`tags: [${parts.join(", ")}]`);
      inTags = false;
      continue;
    }

    if (inTags) {
      const m = line.match(/^(\s+)-\s+(.*)$/);
      if (m) {
        const raw = m[2].trim().replace(/^["']|["']$/g, "");
        const converted = convertTagValue(raw);
        const needsQuote =
          /[:#{}[\],&*?|>!%@`]/.test(converted) || /\s/.test(converted);
        out.push(
          `${m[1]}- ${needsQuote ? JSON.stringify(converted) : converted}`
        );
        continue;
      }
      inTags = false;
    }

    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) {
      const [, key, value] = kv;
      if (key === "date" || key === "draft" || key === "image") {
        out.push(line);
        continue;
      }
      if (value === "") {
        out.push(line);
        continue;
      }
      const unquoted = value.trim().replace(/^["']|["']$/g, "");
      if (key === "title" || key === "description") {
        const converted = convertChinese(unquoted);
        if (/[:#{}[\],&*?|>!%@`]/.test(converted) || converted.includes(":")) {
          out.push(`${key}: ${JSON.stringify(converted)}`);
        } else {
          out.push(`${key}: ${converted}`);
        }
        continue;
      }
      out.push(line);
      continue;
    }
    out.push(line);
  }
  return out.join("\n");
}

function convertFile(srcPath, destPath) {
  const raw = fs.readFileSync(srcPath, "utf-8");
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  let result;
  if (fmMatch) {
    const fm = convertFrontmatter(fmMatch[1]);
    const body = convertText(fmMatch[2]);
    result = `---\n${fm}\n---\n${body}`;
  } else {
    result = convertText(raw);
  }
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, result);
}

function walk(dir, rel = "") {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const relPath = path.join(rel, name);
    if (fs.statSync(full).isDirectory()) {
      walk(full, relPath);
    } else if (/\.(md|mdx)$/.test(name)) {
      convertFile(full, path.join(DEST, relPath));
      console.log("converted", relPath);
    }
  }
}

if (fs.existsSync(DEST)) {
  fs.rmSync(DEST, { recursive: true, force: true });
}
fs.mkdirSync(DEST, { recursive: true });
walk(SRC);
console.log("Done: content/zh-tw generated");
