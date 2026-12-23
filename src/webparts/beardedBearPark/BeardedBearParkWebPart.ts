import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { type IPropertyPaneConfiguration, PropertyPaneTextField } from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';

import { createAgent, type BearAgent } from '../../agent';
import { App } from '../../App';
import { SharePointStore } from '../../sharePointStore';

const MIN_HEIGHT = 480;

export interface BeardedBearParkProps {
  clientId?: string;
  environmentId?: string;
  schemaName?: string;
}

export default class BeardedBearParkWebPart extends BaseClientSideWebPart<BeardedBearParkProps> {
  private _agent: BearAgent | undefined;
  private _root: Root | undefined;
  private _store!: SharePointStore;

  protected async onInit(): Promise<void> {
    const { web, user } = this.context.pageContext;
    this._store = new SharePointStore({
      client: this.context.spHttpClient,
      webUrl: web.absoluteUrl,
      webPath: web.serverRelativeUrl,
      playerName: user.displayName
    });
    this._agent = this._createAgent();
    window.addEventListener('resize', this._fit);
  }

  public render(): void {
    this._fit();
    this._root ??= createRoot(this.domElement);
    this._root.render(React.createElement(App, {
      store: this._store,
      agent: this._agent,
      playerName: this.context.pageContext.user.displayName
    }));
  }

  protected onDispose(): void {
    window.removeEventListener('resize', this._fit);
    this._root?.unmount();
    this._root = undefined;
  }

  protected get disableReactivePropertyChanges(): boolean {
    return true;
  }

  protected onPropertyPaneFieldChanged(): void {
    this._agent = this._createAgent();
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [{
        header: { description: 'Copilot Studio agent. Leave empty to play without the chat. These identifiers are not secrets.' },
        groups: [{
          groupFields: [
            PropertyPaneTextField('environmentId', { label: 'Environment ID' }),
            PropertyPaneTextField('schemaName', { label: 'Agent schema name' }),
            PropertyPaneTextField('clientId', { label: 'App registration client ID' })
          ]
        }]
      }]
    };
  }

  private _createAgent(): BearAgent | undefined {
    const [clientId, environmentId, schemaName] = [this.properties.clientId, this.properties.environmentId, this.properties.schemaName].map(value => value?.trim());
    if (!clientId || !environmentId || !schemaName) return undefined;
    const { aadInfo, user } = this.context.pageContext;
    return createAgent({ tenantId: aadInfo.tenantId.toString(), clientId, environmentId, schemaName, loginHint: user.loginName });
  }

  /** Fills the space left under the SharePoint header. */
  private readonly _fit = (): void => {
    const top = Math.max(0, this.domElement.getBoundingClientRect().top);
    const available = window.innerHeight - (top < window.innerHeight / 2 ? top : 0);
    this.domElement.style.height = `${Math.max(MIN_HEIGHT, Math.floor(available))}px`;
  };
}
