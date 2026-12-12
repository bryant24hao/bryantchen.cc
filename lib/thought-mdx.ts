import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import remarkThoughtGallery from "./remark-thought-gallery.mjs";
import { ThoughtGallery } from "@/components/thought-gallery";

// Shared MDX options for rendering thoughts (list page + home page).
export const thoughtMdxOptions = {
  mdxOptions: {
    remarkPlugins: [remarkGfm, remarkBreaks, remarkThoughtGallery],
  },
};

export const thoughtMdxComponents = { ThoughtGallery };
