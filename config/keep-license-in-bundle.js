// SPFx's minifier moves third-party notices to a separate .LICENSE.txt asset.
// This puts them back at the top of the bundle, so that the package only contains JavaScript.
const SUFFIX = '.LICENSE.txt';

class KeepLicenseInBundlePlugin {
  apply(compiler) {
    const { Compilation, sources } = compiler.webpack;
    compiler.hooks.thisCompilation.tap('KeepLicenseInBundle', compilation => {
      compilation.hooks.processAssets.tap({ name: 'KeepLicenseInBundle', stage: Compilation.PROCESS_ASSETS_STAGE_REPORT }, assets => {
        for (const name of Object.keys(assets).filter(asset => asset.endsWith(SUFFIX))) {
          const bundle = name.slice(0, -SUFFIX.length);
          if (!assets[bundle]) continue;
          const notice = assets[name].source().toString();
          compilation.updateAsset(bundle, source => new sources.ConcatSource(notice, '\n', source));
          compilation.deleteAsset(name);
        }
      });
    });
  }
}

module.exports = webpackConfig => {
  webpackConfig.plugins.push(new KeepLicenseInBundlePlugin());
  return webpackConfig;
};
