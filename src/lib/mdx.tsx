// Server-side MDX rendering for content/** files. The output is plain server-rendered HTML: no client JS.
import { evaluate } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
import remarkGfm from 'remark-gfm';
import type { ComponentProps, ComponentType, ReactElement } from 'react';

type HastNode = { type: string; tagName?: string; properties?: Record<string, unknown>; children?: HastNode[] };

/** Links to other sites open in a new tab (as the old blog HTML did). */
function rehypeExternalLinks() {
  const walk = (node: HastNode) => {
    if (node.type === 'element' && node.tagName === 'a') {
      const href = String(node.properties?.href ?? '');
      if (/^https?:\/\//.test(href) && !href.startsWith('https://www.diskdoctorsamerica.com')) {
        node.properties = { ...node.properties, target: '_blank', rel: ['noopener'] };
      }
    }
    node.children?.forEach(walk);
  };
  return (tree: HastNode) => walk(tree);
}

export type MdxComponents = Record<string, ComponentType<Record<string, unknown>> | string>;

export async function renderMdx(source: string, components?: MdxComponents): Promise<ReactElement> {
  const { default: Content } = await evaluate(source, {
    ...(runtime as unknown as Parameters<typeof evaluate>[1]),
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeExternalLinks],
  });
  return <Content components={components as ComponentProps<typeof Content>['components']} />;
}
