import { type Plugin, parseAst } from 'vite';
import { defaultServerConditions } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * React Server Component tests (`*.rsc.test.tsx`): the modules load with the
 * `react-server` export condition, as a server component's do in Next.js or
 * any other RSC bundler. There, `react` resolves to its server build, which
 * has no `createContext`, `useContext`, `useState` or `useEffect`, so a
 * module that calls one of them at the top fails on import.
 *
 * Two things a bundler does for the server graph are done here as well:
 *
 * - A module that starts with `'use client'` is not loaded. Its exports
 *   become client references, like the ones React's RSC bundler plugins
 *   make, and its imports are never followed (`clientReferences` below).
 * - Packages that import React are bundled (inlined) rather than loaded by
 *   Node. Node links a missing named import from a CommonJS module as an
 *   error, a bundler as `undefined`: `react-markdown` imports `useEffect` for
 *   its `MarkdownHooks`, which no server component calls.
 */

const CLIENT_REFERENCE = "Symbol.for('react.client.reference')";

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

/** Swaps each `'use client'` module for client references to its exports. */
const clientReferences = (): Plugin => ({
  name: 'rsc-client-references',
  transform(code, id) {
    if (!code.includes('use client')) return;
    const { body } = parseAst(code);
    if (!isClientModule(body)) return;
    const refs = exportNames(body, id).map((name) => {
      const ref = `clientReference(${JSON.stringify(`${id}#${name}`)})`;
      return name === 'default' ? `export default ${ref};` : `export const ${name} = ${ref};`;
    });
    return {
      code: [
        // A function, as React's own client references are: a server module
        // may pass one on, render it, or attach it as a static, but calling
        // it is a bug.
        'const clientReference = (id) => Object.defineProperties(',
        '  () => { throw new Error("Called a client component on the server: " + id); },',
        `  { $$typeof: { value: ${CLIENT_REFERENCE} }, $$id: { value: id } },`,
        ');',
        ...refs,
      ].join('\n'),
      map: null,
    };
  },
});

const conditions = ['react-server', ...defaultServerConditions];

export default defineConfig({
  plugins: [clientReferences()],
  resolve: { conditions },
  ssr: { resolve: { conditions, externalConditions: ['react-server'] } },
  test: {
    name: '@eventuras/markdown (react-server)',
    environment: 'node',
    include: ['src/**/*.rsc.test.{ts,tsx}'],
    // Node resolves the packages it loads itself (React) with these.
    execArgv: ['--conditions=react-server'],
    server: { deps: { inline: ['react-markdown', 'lucide-react'] } },
  },
});
