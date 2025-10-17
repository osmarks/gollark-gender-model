const esbuild = require("esbuild")
const sveltePlugin = require("esbuild-svelte")
const path = require("path")
const { sass } = require("svelte-preprocess-sass")
const fs = require("fs")

fs.copyFile(path.join(__dirname, "icon.png"), path.join(__dirname, "../static/icon.png"), () => {})

const argv = process.argv.join(" ")
esbuild
    .context({
        entryPoints: [path.join(__dirname, "src/app.js")],
        bundle: true,
        //minify: true,
        outfile: path.join(__dirname, "static/app.js"),
        plugins: [sveltePlugin({
            preprocess: {
                style: sass()
            }
        })],
        loader: {
            ".woff": "file",
            ".woff2": "file",
            ".ttf": "file"
        },
        logLevel: "info",
        minify: argv.includes("minify")
    })
    .catch(() => process.exit(1))
    .then(ctx => argv.includes("watch") ? ctx.watch() : null)