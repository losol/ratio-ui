import { createRequire } from 'node:module';
import { type Plugin, parseAst } from 'vite';
import { defaultServerConditions } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * React Server Component tests (`*.rsc.test.tsx`): the modules load with the
 * `react-server` export condition, as a server component's do in Next.js or
 * any other RSC bundler. There, `react` resolves to its server build, which
 * has no `createContext`, `useContext`, `useState` or `useEffect`, so a
 * module that calls one of them at the top fails on import. The tests render
 * with React's own RSC renderer, from `react-server-dom-parcel`: its client
 * references carry their module's name, so it needs no client manifest.
 *
 * Two things a bundler does for the server graph are done here as well:
 *
 * - A module that starts with `'use client'` is not loaded. Its exports
 *   become client references, made with React's `createClientReference`, and
 *   its imports are never followed (`clientReferences` below).
 * - Packages that import React are bundled (inlined) rather than loaded by
 *   Node. Node links a missing named import from a CommonJS module as an
 *   error, a bundler as `undefined`: `react-markdown` imports `useEffect` for
 *   its `MarkdownHooks`, which no server component calls.
 */

// By path, so that a `'use client'` module in any package can import it.
const rscServer = createRequire(import.meta.url).resolve('react-server-dom-parcel/server.node');

/** Whether the module's directive prologue holds `'use client'`. */
const isClientModule = (body: ReturnType<typeof parseAst>['body']) => {
  for (const stmt of body) {
    if (stmt.type !== 'ExpressionStatement' || !('directive' in stmt)) return false;
    if (stmt.directive === 'use client') return true;
  }
  return false;
};

/** The names a module exports. */
const exportNames = (body: ReturnType<typeof parseAst>['body'], id: string) => {
  const names: string[] = [];
  for (const stmt of body) {
    if (stmt.type === 'ExportDefaultDeclaration') names.push('default');
    if (stmt.type === 'ExportAllDeclaration') {
      throw new Error(`${id}: 'use client' module with \`export *\` is not supported here`);
    }
    if (stmt.type !== 'ExportNamedDeclaration') continue;
    for (const spec of stmt.specifiers) {
      const name = spec.exported;
      names.push(name.type === 'Identifier' ? name.name : String(name.value));
    }
    const decl = stmt.declaration;
    if (!decl) continue;
    if (decl.type === 'VariableDeclaration') {
      for (const d of decl.declarations) if (d.id.type === 'Identifier') names.push(d.id.name);
    } else if ('id' in decl && decl.id) {
      names.push(decl.id.name);
    }
  }
  return names;
};

/**
 * Swaps each `'use client'` module for client references to its exports. A
 * reference names the module by its file path, which the test's client side
 * imports.
 */
const clientReferences = (): Plugin => ({
  name: 'rsc-client-references',
  transform(code, id) {
    if (!code.includes('use client')) return;
    const { body } = parseAst(code);
    if (!isClientModule(body)) return;
    const refs = exportNames(body, id).map((name) => {
      const ref = `createClientReference(${JSON.stringify(id)}, ${JSON.stringify(name)}, [])`;
      return name === 'default' ? `export default ${ref};` : `export const ${name} = ${ref};`;
    });
    const imports = `import { createClientReference } from ${JSON.stringify(rscServer)};`;
    return { code: [imports, ...refs].join('\n'), map: null };
  },
});

export default defineConfig({
  plugins: [clientReferences()],
  ssr: { resolve: { conditions: ['react-server', ...defaultServerConditions] } },
  test: {
    name: '@eventuras/markdown (react-server)',
    environment: 'node',
    include: ['src/**/*.rsc.test.{ts,tsx}'],
    // Node resolves the packages it loads itself (React) with this.
    execArgv: ['--conditions=react-server'],
    server: { deps: { inline: ['react-markdown', 'lucide-react'] } },
  },
});
