const fs = require('node:fs');
const path = require('node:path');
const { compileFunction } = require('node:vm');

function loadModule(relativePath, dependencies, plugins = []) {
  const filename = path.resolve(__dirname, '..', relativePath);
  const source = fs.readFileSync(filename, 'utf8');
  const code = plugins.length ? require('@babel/core').transformSync(source, {
    filename, babelrc: false, configFile: false, plugins,
  }).code : source;
  const module = { exports: {} };
  const load = compileFunction(code, ['require', 'module', 'exports'], { filename });
  load(name => {
    if (!Object.hasOwn(dependencies, name)) throw new Error('Unexpected dependency: ' + name);
    return dependencies[name];
  }, module, module.exports);
  return module.exports;
}

module.exports = { loadModule };
