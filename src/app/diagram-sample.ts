/**
 * Customer-like UML use-case diagram ("Sistema Eventos IA V2" style) used to replicate:
 *   1) Connector end attaches to a different point/port than intended on a busy node.
 *   2) New / moved relationships do not keep the correct endpoints.
 *
 * Configuration mirrors what the customer described:
 *  - getNodeDefaults injects 24 PointPorts (top/right/bottom/left _1.._6 at k/7), Square 8x8,
 *    PortVisibility.Hover, constraints left at PortConstraints.Default.
 *  - getConnectorDefaults: Orthogonal, segments [{type:'Orthogonal'}], targetDecorator None,
 *    constraints Default | DragSegmentThumb | Tooltip, hitPadding 10..15.
 *  - Modules: ConnectorEditing, ConnectorBridging, Snapping, UndoRedo, LineRouting (not enabled).
 *  - DiagramConstraints.Default | Tooltip | UndoRedo; snap ShowLines | SnapToLines.
 *  - No connectionChange handler; collectionChange / sourcePointChange / targetPointChange / drop used.
 *  - Palette-drop rules: sourceID === targetID -> release target; attached to two nodes -> clear both ends.
 *  - On load: re-assign sourceID/targetID of connectors and dataBind().
 */
import {
  ConnectorConstraints, ConnectorModel, DiagramConstraints, NodeModel, PointPortModel,
  PortVisibility, SnapConstraints, SnapSettingsModel, PaletteModel, Diagram, IEndChangeEventArgs,
  ICollectionChangeEventArgs, IDropEventArgs, PointModel, DecoratorModel
} from '@syncfusion/ej2-diagrams';

// ---------------------------------------------------------------- shapes
const ACTOR_PATH =
  'M12,9 A8,8 0 1,1 28,9 A8,8 0 1,1 12,9 Z M20,17 L20,40 M4,26 L36,26 M20,40 L6,60 M20,40 L34,60';
const GREEN = '#2E7D32';
const UC_FILL = '#FFF8D6';
const UC_STROKE = '#55703A';

export function actor(id: string, name: string, x: number, y: number): NodeModel {
  return {
    id, offsetX: x, offsetY: y, width: 40, height: 60,
    shape: { type: 'Path', data: ACTOR_PATH },
    style: { strokeColor: GREEN, strokeWidth: 2, fill: 'transparent' },
    annotations: [{ content: name, offset: { x: 0.5, y: 1 }, verticalAlignment: 'Top', margin: { top: 4 },
      style: { fontSize: 11, bold: true, color: '#222' } }],
    addInfo: { kind: 'Actor' } as any
  };
}

export function useCase(id: string, text: string, x: number, y: number): NodeModel {
  return {
    id, offsetX: x, offsetY: y, width: 140, height: 52,
    shape: { type: 'Basic', shape: 'Ellipse' },
    style: { fill: UC_FILL, strokeColor: UC_STROKE, strokeWidth: 1.5 },
    annotations: [{ content: text, width: 112, style: { fontSize: 10, color: '#222', textWrapping: 'Wrap' } }],
    addInfo: { kind: 'UseCase' } as any
  };
}

const arrow: DecoratorModel = { shape: 'Arrow', width: 9, height: 9, style: { fill: '#111', strokeColor: '#111' } };

/** numbered message/flow between two ports */
function flow(id: string, label: string, s: string, sp: string, t: string, tp: string): ConnectorModel {
  return {
    id, sourceID: s, sourcePortID: sp, targetID: t, targetPortID: tp, targetDecorator: arrow,
    annotations: [{ content: label, alignment: 'Center', offset: 0.5, displacement: { x: 0, y: 8 },
      width: 190, style: { fontSize: 8.5, color: '#333', textWrapping: 'Wrap' } }]
  };
}

// ---------------------------------------------------------------- model
export const nodes: NodeModel[] = [
  actor('org', 'Organizador', 470, 300),
  actor('cont', 'Responsable de contenido', 900, 270),
  actor('com', 'Responsable comercial', 930, 470),
  actor('log', 'Responsable logístico', 420, 820),
  actor('sol', 'Cliente solicitante', 140, 470),
  actor('dir', 'Gerencia', 140, 740),
  useCase('uc1', 'Consultar información de solicitudes de curso', 470, 70),
  useCase('uc2', 'Ajustar condiciones de capacitación', 290, 190),
  useCase('uc3', 'Actualizar información de capacitación', 1110, 150),
  useCase('uc4', 'Confirmar realización del evento', 640, 600),
  useCase('uc5', 'Registrar nuevas oportunidades comerciales', 1110, 420),
  useCase('uc6', 'Gestión logística de capacitación', 150, 960),
  useCase('uc7', 'Consultar oferta disponible', 700, 960),
  useCase('uc8', 'Registrar solicitud de capacitación', 140, 110),
];

export const connectors: ConnectorModel[] = [
  // many flows converging on "Organizador" (busy node, all sides)
  flow('f3', '3: Notificar interés en organización o publicación de capacitación.', 'uc8', 'right_3', 'org', 'top_2'),
  flow('f33', '33: Ingresa modificaciones acordadas sobre condiciones, agenda, contenido, modalidad o visibilidad.', 'uc1', 'bottom_3', 'org', 'top_4'),
  flow('f4', '4: Solicitar definición o validación del propósito, enfoque académico, público objetivo, nivel y estructura.', 'org', 'right_2', 'cont', 'left_2'),
  flow('f19', '19: Definir contactos, empresas o segmentos para promoción directa, si aplica.', 'org', 'right_3', 'com', 'left_2'),
  flow('f6', '6: Coordinar actividad, contenido y visibilidad.', 'uc2', 'right_4', 'org', 'left_2'),
  flow('f5', '5: Confirmar interés de capacitación y finalizar detalles para su realización.', 'sol', 'right_2', 'org', 'left_4'),
  flow('f1', '1: Confirmar lineamiento estratégico o solicitar ajuste, si aplica.', 'dir', 'top_4', 'org', 'left_5'),
  flow('f22', '22: Informar la capacitación a publicar cuando su alcance, impacto o estrategia lo requiera.', 'org', 'left_6', 'dir', 'top_2'),
  flow('f11', '11: Confirmar que la capacitación será preparada para publicación.', 'org', 'right_5', 'uc4', 'top_3'),
  // the connector the customer drags in the video
  flow('f12', '12: Validar condiciones operativas de la capacitación, y crear un plan de trabajo.', 'org', 'bottom_3', 'log', 'top_3'),
  flow('f15', '15: Definir estrategia de comunicación: propósito, público objetivo y mensaje.', 'org', 'bottom_4', 'com', 'bottom_2'),
  flow('f30', '30: Informar publicación exitosa de la capacitación.', 'org', 'bottom_5', 'uc7', 'top_2'),
  flow('f14', '14: Registrar condiciones y fechas de preparación y realización de las sesiones de la capacitación.', 'log', 'left_2', 'uc6', 'top_3'),
  flow('f27', '27: Validar que la ficha publicada refleje modalidad presencial, lugar, capacidad y condiciones.', 'uc7', 'left_3', 'log', 'right_4'),
  flow('f7', '7: Validar contenidos, cursos, materiales y duración.', 'cont', 'top_3', 'uc3', 'left_3'),
  flow('f20', '20: Contactar empresas o segmentos priorizados para promocionar la capacitación.', 'com', 'left_5', 'uc4', 'right_2'),
  flow('f21', '21: Registrar nuevas oportunidades.', 'com', 'right_3', 'uc5', 'left_3'),
  flow('f9', '9: Confirmar interés de capacitación y finalizar detalles para su realización.', 'sol', 'top_3', 'uc8', 'bottom_3'),
];

// ---------------------------------------------------------------- customer defaults
const NO_PORT_SHAPES = ['UmlClassifier', 'UmlActivity', 'SwimLane'];

export function makePorts(): PointPortModel[] {
  const ports: PointPortModel[] = [];
  const sides: Array<[string, (o: number) => PointModel]> = [
    ['top', (o) => ({ x: o, y: 0 })], ['right', (o) => ({ x: 1, y: o })],
    ['bottom', (o) => ({ x: o, y: 1 })], ['left', (o) => ({ x: 0, y: o })],
  ];
  for (const [side, at] of sides) {
    for (let k = 1; k <= 6; k++) {
      ports.push({ id: `${side}_${k}`, offset: at(k / 7), shape: 'Square', width: 8, height: 8,
        visibility: PortVisibility.Hover, style: { fill: '#E3F2FD', strokeColor: '#1565C0' } });
    }
  }
  return ports;
}

export function getNodeDefaults(node: NodeModel): NodeModel {
  const t = node.shape && node.shape.type;
  if (t && NO_PORT_SHAPES.indexOf(t) !== -1) { node.ports = []; return node; }
  if (!node.ports || node.ports.length === 0) { node.ports = makePorts(); }
  return node;
}

export function getConnectorDefaults(c: ConnectorModel): ConnectorModel {
  c.type = 'Orthogonal';
  c.segments = [{ type: 'Orthogonal' }];
  if (!c.targetDecorator || !c.targetDecorator.shape) { c.targetDecorator = { shape: 'None' }; }
  c.constraints = ConnectorConstraints.Default | ConnectorConstraints.DragSegmentThumb | ConnectorConstraints.Tooltip;
  c.hitPadding = 12;
  c.style = { strokeColor: '#111', strokeWidth: 1.2 };
  return c;
}

export const diagramConstraints = DiagramConstraints.Default | DiagramConstraints.Tooltip | DiagramConstraints.UndoRedo;
export const snapSettings: SnapSettingsModel = { constraints: SnapConstraints.ShowLines | SnapConstraints.SnapToLines };

// ---------------------------------------------------------------- palette (UML - Casos de uso)
export const palettes: PaletteModel[] = [{
  id: 'uml_usecase', title: 'UML - Casos de uso', expanded: true,
  symbols: [
    { ...actor('p_actor', 'Actor', 0, 0), offsetX: undefined, offsetY: undefined } as NodeModel,
    { ...useCase('p_uc', 'Caso de Uso', 0, 0), offsetX: undefined, offsetY: undefined } as NodeModel,
    { id: 'p_assoc', type: 'Orthogonal', sourcePoint: { x: 0, y: 0 }, targetPoint: { x: 60, y: 40 },
      targetDecorator: { shape: 'Arrow' }, addInfo: { kind: 'Association' } } as ConnectorModel,
    { id: 'p_include', type: 'Orthogonal', sourcePoint: { x: 0, y: 0 }, targetPoint: { x: 60, y: 40 },
      style: { strokeDashArray: '5,3' }, targetDecorator: { shape: 'OpenArrow' },
      annotations: [{ content: '«include»', style: { fontSize: 9 } }], addInfo: { kind: 'Include' } } as ConnectorModel,
    { id: 'p_dep', type: 'Orthogonal', sourcePoint: { x: 0, y: 0 }, targetPoint: { x: 60, y: 40 },
      style: { strokeDashArray: '5,3' }, targetDecorator: { shape: 'OpenArrow' }, addInfo: { kind: 'Dependency' } } as ConnectorModel,
  ]
}];

// ---------------------------------------------------------------- customer event logic
export type Logger = (msg: string) => void;

/** "On load, we reassign sourceID/targetID of connectors whose ends became desynchronized, followed by dataBind()" */
export function resyncConnectorsOnLoad(diagram: Diagram, log: Logger): void {
  let n = 0;
  const table: any = diagram.nameTable;
  for (const c of diagram.connectors as any[]) {
    const live: any = table[c.id];
    if (!live) { continue; }
    if (c.sourceID && !table[c.sourceID]) { live.sourceID = ''; n++; } else if (c.sourceID) { live.sourceID = c.sourceID; }
    if (c.targetID && !table[c.targetID]) { live.targetID = ''; n++; } else if (c.targetID) { live.targetID = c.targetID; }
  }
  diagram.dataBind();
  log(`load: reassigned connector ends (${n} desynchronized)`);
}

/** Palette drop rules described by the customer */
export function onDrop(diagram: Diagram, args: IDropEventArgs, log: Logger): void {
  const el: any = args.element;
  if (!el || !(el.sourcePoint)) { return; } // only connectors
  setTimeout(() => {
    const c: any = (diagram.nameTable as any)[el.id];
    if (!c) { return; }
    if (c.sourceID && c.sourceID === c.targetID) {
      c.targetID = ''; c.targetPortID = '';
      c.targetPoint = { x: c.sourcePoint.x + 80, y: c.sourcePoint.y + 60 };
      log(`drop ${c.id}: sourceID === targetID -> released target`);
    } else if (c.sourceID && c.targetID) {
      c.sourceID = ''; c.targetID = ''; c.sourcePortID = ''; c.targetPortID = '';
      log(`drop ${c.id}: attached to two nodes -> cleared both ends`);
    } else {
      log(`drop ${c.id}: source=${c.sourceID || '-'} target=${c.targetID || '-'}`);
    }
    diagram.dataBind();
  }, 0);
}

export function onCollectionChange(args: ICollectionChangeEventArgs, log: Logger): void {
  if (args.state === 'Changed') { log(`collectionChange ${args.type} ${(args.element as any).id}`); }
}

export function describeEnd(args: IEndChangeEventArgs, end: 'source' | 'target'): string {
  const c: any = args.connector;
  const id = end === 'source' ? c.sourceID : c.targetID;
  const port = end === 'source' ? c.sourcePortID : c.targetPortID;
  const p: any = args.newValue;
  return `${end}PointChange Completed on ${c.id}: ${end}ID=${id || '(none)'} ${end}PortID=${port || '(none)'} ` +
    `point=(${Math.round(p.x)},${Math.round(p.y)})`;
}
