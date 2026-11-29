import commonjs from '@rollup/plugin-commonjs';
import babel from '@rollup/plugin-babel';
import terser from '@rollup/plugin-terser';
import resolve from '@rollup/plugin-node-resolve';
import fs from 'fs';

const pkg = JSON.parse(fs.readFileSync('./package.json', 'utf-8'));

const isProduction = process.env.NODE_ENV === 'production';

const umd = [
    {
        input: 'src/index.js',
        output: {
            name: 'futterman',
            file: pkg.main,
            format: 'umd',
            sourcemap: isProduction,
        },
        plugins: [
            resolve(),
            commonjs(),
            babel({
                exclude: /node_modules/,
                sourceMaps: isProduction,
            }),
            isProduction && terser(),
        ],
    },
];

export default umd;
