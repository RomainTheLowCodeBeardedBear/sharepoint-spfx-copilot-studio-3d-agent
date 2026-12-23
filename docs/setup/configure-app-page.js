// Run in the browser console, on the page that hosts the game, as someone who can edit it.
// Saves the agent settings in the web part, then republishes the page.
(async () => {
  const settings = {
    environmentId: '',
    schemaName: '',
    clientId: ''
  };

  const WEB_PART = 'c3c759b3-ef22-49b0-b7ac-f9ae8c38e081';
  const json = 'application/json;odata=nometadata';
  if (Object.values(settings).some(value => !value)) throw new Error('Fill in the three settings first.');

  const site = location.pathname.split('/SitePages/')[0];
  const api = `${location.origin}${site}/_api/`;
  const { FormDigestValue } = await (await fetch(`${api}contextinfo`, { method: 'POST', headers: { accept: json } })).json();
  const send = async (path, method, body, headers = {}) => {
    const response = await fetch(api + path, {
      method, body, headers: { accept: json, 'content-type': json, 'X-RequestDigest': FormDigestValue, ...headers }
    });
    if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`);
    return response;
  };

  const file = `${decodeURIComponent(location.pathname)}`.replace(/'/g, "''");
  const { Id } = await (await send(`web/GetFileByServerRelativePath(decodedurl='${encodeURIComponent(file)}')/ListItemAllFields?$select=Id`, 'GET')).json();
  const page = await (await send(`sitepages/pages(${Id})/checkoutpage`, 'POST')).json();
  const canvas = JSON.parse(page.CanvasContent1);
  const parts = canvas.filter(control => control.webPartId === WEB_PART);
  if (parts.length !== 1) throw new Error(`Expected one game on this page, found ${parts.length}.`);
  parts[0].webPartData.properties = { ...parts[0].webPartData.properties, ...settings };

  await send(`sitepages/pages(${Id})/savepage`, 'POST', JSON.stringify({
    CanvasContent1: JSON.stringify(canvas), LayoutWebpartsContent: page.LayoutWebpartsContent, Title: page.Title
  }), { 'IF-MATCH': '*', 'X-HTTP-Method': 'MERGE' });
  await send(`sitepages/pages(${Id})/publish`, 'POST');
  console.log('Done. Reload the page.');
})();
