/**
 * Change this to `true` to generate source maps alongside your production bundle. This is useful for debugging, but
 * will increase total bundle size and expose your source code.
 */
const sourceMapsInProduction = true;

/*********************************************************************************************************************/
/**********                                              Vite                                               **********/
/*********************************************************************************************************************/

import { defineConfig, type Alias, type UserConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import path from 'path';
import { sveltePreprocess } from 'svelte-preprocess';
import autoprefixer from 'autoprefixer';
import Icons from 'unplugin-icons/vite';
//import pkg from './package.json'
import tsconfig from './tsconfig.json' with { type: 'json' };

const production = process.env.NODE_ENV === 'production';
const config = <UserConfig>defineConfig({
    plugins: [
        svelte({
            emitCss: production,
            preprocess: sveltePreprocess({
                // it can't find the file in the same directrory otherwise, wtf
                // typescript: {
                //     tsconfigFile: `./apps/frontend/tsconfig.json`,
                // },
                // scss: {
                //     prependData: `
                // @import 'scss/mixins.scss';
                // @import 'scss/variables.scss';
                // `,
                // },
            }),
            compilerOptions: {
                dev: !production,
                hmr: !production,
            },
            // hot: true,
            prebundleSvelteLibraries: true,
        }),
        Icons({ compiler: 'svelte' }),
    ],
    build: {
        manifest: true,
        rollupOptions: {
            input: {
                admin: 'admin/admin.ts',
                auctions: 'auctions/auctions.ts',
                leaderboards: 'leaderboards/leaderboards.ts',
                'user-home': 'user-home/user-home.ts',
            },
            output: {
                assetFileNames: 'dist/assets/[name]-[hash][extname]',
                chunkFileNames: 'dist/assets/[name]-[hash].js',
                entryFileNames: 'dist/assets/[name]-[hash].js',
                manualChunks: (id) => {
                    if (id.includes('node_modules') && !id.includes('/chart')) {
                        return 'vendor';
                    } else if (id.startsWith('~icons/')) {
                        return 'icons';
                    }

                    // console.log(id);
                    return null;
                },
            },
        },
        sourcemap: sourceMapsInProduction,
    },
    clearScreen: false,
    css: {
        postcss: {
            plugins: [autoprefixer()],
        },
    },
    /*esbuild: {
		keepNames: true,
	},*/
    // optimizeDeps: {
    //     disabled: false,
    // },
    server: {
        host: '0.0.0.0',
        port: 55505,
        hmr: {
            clientPort: 55505,
            port: 55505,
            protocol: 'ws',
        },
        watch: {
            ignored: ['**/.svelte-check/**'],
        },
        /*watch: {
            usePolling: true, // Docker/WSL2 need this
            interval: 500,
        },*/
    },
});

// Load path aliases from the tsconfig.json file
const aliases = tsconfig.compilerOptions.paths as Record<string, string[]>;

const newAliases: Alias[] = [];
for (const alias in aliases) {
    const paths = aliases[alias].map((p: string) => path.resolve(import.meta.dirname, p));

    // Our tsconfig uses glob path formats, whereas webpack just wants directories
    // We'll need to transform the glob format into a format acceptable to webpack

    const wpAlias = alias.replace(/(\\|\/)\*$/, '');
    const wpPaths = paths.map((p: string) => p.replace(/(\\|\/)\*$/, ''));

    if (!config.resolve) config.resolve = {};
    if (!config.resolve.alias) config.resolve.alias = [];

    if (config.resolve && config.resolve.alias && !(wpAlias in config.resolve.alias)) {
        newAliases.push({ find: wpAlias, replacement: wpPaths[0] });
    }
}

config.resolve.alias = newAliases;

export default config;
