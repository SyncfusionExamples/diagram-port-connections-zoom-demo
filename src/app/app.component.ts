import { Component, ViewChild, ViewEncapsulation } from '@angular/core';
import {
  DiagramModule, SymbolPaletteModule, DiagramComponent,
  ConnectorEditingService, ConnectorBridgingService, SnappingService, UndoRedoService, LineRoutingService
} from '@syncfusion/ej2-angular-diagrams';
import {
  ConnectorModel, IEndChangeEventArgs, ICollectionChangeEventArgs, IDropEventArgs,
  ISelectionChangeEventArgs, PointModel, SymbolInfo
} from '@syncfusion/ej2-diagrams';
import * as S from './diagram-sample';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DiagramModule, SymbolPaletteModule],
  // Same module set the customer injects (LineRouting injected but not enabled in the main editor)
  providers: [ConnectorEditingService, ConnectorBridgingService, SnappingService, UndoRedoService, LineRoutingService],
  encapsulation: ViewEncapsulation.None,
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  @ViewChild('diagram') diagram!: DiagramComponent;

  nodes = S.nodes;
  connectors = S.connectors;
  getNodeDefaults = S.getNodeDefaults;
  getConnectorDefaults = S.getConnectorDefaults;
  constraints = S.diagramConstraints;
  snapSettings = S.snapSettings;
  palettes = S.palettes;
  scrollSettings = { scrollLimit: 'Infinity' as const };
  symbolMargin = { left: 8, right: 8, top: 8, bottom: 8 };
  getSymbolInfo = (): SymbolInfo => ({ fit: true, description: { text: '' } });

  selectedState = 'Select a connector to see its endpoints.';
  logLines: string[] = [];

  private log: S.Logger = (m: string) => {
    this.logLines.unshift(new Date().toLocaleTimeString() + '  ' + m);
  };

  onCreated(): void {
    S.resyncConnectorsOnLoad(this.diagram as any, this.log);
    this.diagram.zoomTo({ type: 'ZoomOut', zoomFactor: 0.25 });
  }

  onSourcePointChange(args: IEndChangeEventArgs): void { this.endChange(args, 'source'); }
  onTargetPointChange(args: IEndChangeEventArgs): void { this.endChange(args, 'target'); }

  private endChange(args: IEndChangeEventArgs, end: 'source' | 'target'): void {
    if (args.state !== 'Completed') { return; }
    this.log(S.describeEnd(args, end));
    setTimeout(() => this.refreshState(), 0);
  }

  onCollectionChange(args: ICollectionChangeEventArgs): void { S.onCollectionChange(args, this.log); }
  onDrop(args: IDropEventArgs): void { S.onDrop(this.diagram as any, args, this.log); }
  onSelectionChange(args: ISelectionChangeEventArgs): void { if (args.state === 'Changed') { this.refreshState(); } }

  refreshState(): void {
    const sel: any = this.diagram.selectedItems;
    const c: ConnectorModel | undefined = sel.connectors && sel.connectors[0];
    if (!c) { this.selectedState = 'Select a connector to see its endpoints.'; return; }
    const live: any = (this.diagram.nameTable as any)[c.id as string];
    const pt = (p: PointModel) => `(${Math.round(p.x as number)}, ${Math.round(p.y as number)})`;
    this.selectedState =
      `${live.id}\nsource: ${live.sourceID || '(none)'} / ${live.sourcePortID || '(no port)'} @ ${pt(live.sourcePoint)}\n` +
      `target: ${live.targetID || '(none)'} / ${live.targetPortID || '(no port)'} @ ${pt(live.targetPoint)}`;
  }

  zoom(inOut: 'ZoomIn' | 'ZoomOut'): void { this.diagram.zoomTo({ type: inOut, zoomFactor: 0.2 }); }
  reset(): void { location.reload(); }
}
