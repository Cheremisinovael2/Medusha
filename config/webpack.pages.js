const HtmlWebpackPlugin = require('html-webpack-plugin')
const fs = require('fs')
const { createHash } = require('crypto')
const path = require('path')
const root = path.resolve(__dirname, '..')
const preview = path.join(root, 'previews/homepage')
const site = path.join(root, 'src/site')
module.exports = [
  new HtmlWebpackPlugin({
    template: './src/index.html',
    filename: 'legacy.html',
    chunks: ['index'],
  }),
  {
    apply(compiler) {
      compiler.hooks.thisCompilation.tap('Medusha', (compilation) => {
        compilation.hooks.processAssets.tap(
          {
            name: 'Medusha',
            stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL,
          },
          () => {
            const emit = (name, data) =>
              compilation.emitAsset(
                name,
                new compiler.webpack.sources.RawSource(data),
              )
            function copy(dir, name) {
              const input = path.join(dir, name)
              if (fs.statSync(input).isDirectory()) {
                compilation.contextDependencies.add(input)
                for (const file of fs.readdirSync(input))
                  copy(dir, name + '/' + file)
              } else {
                compilation.fileDependencies.add(input)
                emit(name, fs.readFileSync(input))
              }
            }
            for (const name of fs.readdirSync(preview))
              if (name !== 'index.html') copy(preview, name)
            for (const name of ['media', 'site.css', 'shop.js'])
              copy(site, name)
            const template = path.join(preview, 'index.html')
            compilation.fileDependencies.add(template)
            for (const file of ['products.js', 'pages.js', 'dimensions.json']) {
              const source = path.join(site, file)
              compilation.fileDependencies.add(source)
              delete require.cache[source]
            }
            const pages = require('../src/site/pages')(
              fs.readFileSync(template, 'utf8'),
            )
            const version = (file, folder = site) => createHash('sha256')
              .update(fs.readFileSync(path.join(folder, file)))
              .digest('hex')
              .slice(0, 12)
            const styleVersion = version('site.css')
            const shopVersion = version('shop.js')
            for (const [name, html] of Object.entries(pages)) {
              const versioned = html
                .replace('href="site.css"', `href="site.css?v=${styleVersion}"`)
                .replace('src="shop.js"', `src="shop.js?v=${shopVersion}"`)
                .replace(/(src|href)="(loader\.css|style\.css|motion\.js|loader\.js|main\.js)"/g,
                  (_, attr, file) => attr + '="' + file + '?v=' + version(file, preview) + '"')
              emit(name + '.html', versioned)
            }
          },
        )
      })
    },
  },
]
