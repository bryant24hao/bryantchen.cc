// Remark plugin: turns runs of image-only paragraphs (standard Markdown images)
// into a single <ThoughtGallery images="[...]" /> element, so no special
// syntax is needed in thoughts. A run = consecutive top-level paragraphs that
// contain nothing but images (line breaks / whitespace between them are fine).

function isImageOnlyParagraph(node) {
  if (!node || node.type !== "paragraph" || !node.children?.length) return false;
  let hasImage = false;
  for (const child of node.children) {
    if (child.type === "image") hasImage = true;
    else if (child.type === "break") continue;
    else if (child.type === "text" && child.value.trim() === "") continue;
    else return false;
  }
  return hasImage;
}

function collectImages(paragraph) {
  return paragraph.children
    .filter((child) => child.type === "image")
    .map((child) => ({ src: child.url, alt: child.alt || "" }));
}

export default function remarkThoughtGallery() {
  return (tree) => {
    const out = [];
    let run = [];

    const flush = () => {
      if (run.length === 0) return;
      out.push({
        type: "mdxJsxFlowElement",
        name: "ThoughtGallery",
        attributes: [
          { type: "mdxJsxAttribute", name: "images", value: JSON.stringify(run) },
        ],
        children: [],
      });
      run = [];
    };

    for (const node of tree.children) {
      if (isImageOnlyParagraph(node)) {
        run.push(...collectImages(node));
      } else {
        flush();
        out.push(node);
      }
    }
    flush();
    tree.children = out;
  };
}
