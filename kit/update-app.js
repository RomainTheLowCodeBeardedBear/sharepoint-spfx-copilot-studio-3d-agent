// Run in the browser console, on any page of the site, as a site owner.
// Deploys the package that is in the site's own app catalog, then updates the app on the site.
(async () => {
  const TITLE = 'Low Code Bearded Bear Park';
  const json = 'application/json;odata=nometadata';
  const site = location.pathname.match(/^\/(?:sites|teams)\/[^/]+/)?.[0] ?? '';
  const api = `${location.origin}${site}/_api/`;
  const apps = 'web/sitecollectionappcatalog/AvailableApps';

  const { FormDigestValue } = await (await fetch(`${api}contextinfo`, { method: 'POST', headers: { accept: json } })).json();
  const call = async (path, method = 'GET', body) => {
    const response = await fetch(api + path, {
      method, body, cache: 'no-store', headers: { accept: json, 'content-type': json, 'X-RequestDigest': FormDigestValue }
    });
    if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`);
    return response;
  };
  const find = async () => (await (await call(apps)).json()).value.find(app => app.Title === TITLE);

  let app = await find();
  if (!app) throw new Error('The game is not in the app catalog of this site.');
  if (!app.InstalledVersion) throw new Error('Add the app to the site first, from Site contents.');
  if (app.InstalledVersion === app.AppCatalogVersion) {
    console.log(`Already up to date: ${app.InstalledVersion}.`);
    return;
  }

  const path = `${apps}/GetById('${app.ID}')`;
  await call(`${path}/Deploy`, 'POST', JSON.stringify({ skipFeatureDeployment: true }));
  await call(`${path}/Upgrade`, 'POST');
  for (let i = 0; i < 20 && app.InstalledVersion !== app.AppCatalogVersion; i++) {
    await new Promise(resolve => setTimeout(resolve, 3000));
    app = await find();
  }
  console.log(app.InstalledVersion === app.AppCatalogVersion
    ? `Done: ${app.InstalledVersion}. Reload the game with Ctrl + F5.`
    : 'Still updating. Run this again in a minute.');
})();
