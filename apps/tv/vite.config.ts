import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { transformAsync } from '@babel/core';
import { tvBuildInfo } from './build-info';
const workspace = process.cwd();
const paths = JSON.parse(readFileSync('tsconfig.base.json', 'utf8'))
    .compilerOptions.paths as Record<string, string[]>;
export default defineConfig({
    root: resolve(workspace, 'apps/tv'),
    base: './',
    define: { __TV_BUILD_INFO__: JSON.stringify(tvBuildInfo(workspace)) },
    plugins: [
        {
            // Chromium 63 (Tizen 5.0): \\p{..} ve adli gruplar yok.
            name: 'eski-regex',
            enforce: 'pre',
            async transform(code, id) {
                const file = id.split('?')[0];
                if (
                    !/\.[cm]?[jt]sx?$/.test(file) ||
                    !/\\p\{|\(\?<[a-zA-Z]/i.test(code)
                )
                    return null;
                const out = await transformAsync(code, {
                    filename: file,
                    babelrc: false,
                    configFile: false,
                    sourceMaps: true,
                    parserOpts: {
                        plugins: /tsx?$/.test(file)
                            ? [
                                  'typescript',
                                  ...(file.endsWith('x')
                                      ? ['jsx' as const]
                                      : []),
                              ]
                            : [],
                    },
                    plugins: [
                        [
                            '@babel/plugin-transform-unicode-property-regex',
                            { useUnicodeFlag: true },
                        ],
                        '@babel/plugin-transform-named-capturing-groups-regex',
                    ],
                });
                return { code: out!.code!, map: out!.map as never };
            },
        },
        preact({ devToolsEnabled: false }),
        {
            name: 'tv-runtime-contract',
            apply: 'build',
            generateBundle() {
                for (const id of this.getModuleIds()) {
                    if (
                        /^(?:node:|electron$)/.test(id) ||
                        id.includes('__vite-browser-external')
                    )
                        this.error('TV output contains a non-browser module');
                    if (
                        /node_modules\/(?:@angular|@ngrx|electron|rxjs)\//.test(
                            id
                        )
                    )
                        this.error(
                            'TV output contains a forbidden runtime dependency'
                        );
                }
            },
            closeBundle() {
                const file = resolve(workspace, 'dist/apps/tv/index.html');
                // Packaged file:// pages need a classic script, not a CORS module fetch.
                writeFileSync(
                    file,
                    readFileSync(file, 'utf8')
                        .replace(/ type="module"/g, ' defer')
                        .replace(/ crossorigin/g, '')
                );
            },
        },
    ],
    resolve: {
        alias: Object.keys(paths)
            .filter((k) => k.startsWith('@iptvnator/'))
            // Vite matches the first prefix: a sub-entrypoint must precede
            // its parent barrel, regardless of tsconfig declaration order.
            .sort((a, b) => b.length - a.length)
            .map((find) => ({
                find,
                replacement: resolve(workspace, paths[find][0]),
            })),
    },
    server: { port: 4310, strictPort: true },
    build: {
        outDir: '../../dist/apps/tv',
        emptyOutDir: true,
        target: ['chrome63', 'es2018'],
        cssTarget: 'chrome63',
        modulePreload: false,
        rollupOptions: {
            output: { format: 'iife' },
        },
    },
});
