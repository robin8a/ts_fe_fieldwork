import type {
  FieldWork,
  CheckList,
  User,
  UserFieldWork,
  FieldWorkCheckList,
  UserCheckList,
} from '../types'
import { FieldWorkType, CheckListType } from '../types'

function ts(isoDate: string): number {
  return new Date(isoDate).getTime()
}

function id(): string {
  return crypto.randomUUID()
}

// --- Seed: Checklist "Salida de Campo Alométrica" from PDF (categories + items) ---
const seedCheckLists: CheckList[] = [
  // Parents (categories)
  {
    id: 'cl-cat-1',
    type: CheckListType.Mandatory,
    name: 'Instrumentos de Medición (El "Kit" Alométrico)',
    description: 'Elementos críticos para obtener las variables de estado del árbol.',
    order: 0,
    checkListParent: null,
  },
  {
    id: 'cl-cat-2',
    type: CheckListType.Mandatory,
    name: 'Material de Registro y Marcación',
    description: '',
    order: 1,
    checkListParent: null,
  },
  {
    id: 'cl-cat-3',
    type: CheckListType.Optional,
    name: 'Equipo de Identificación y Recolección',
    description: '',
    order: 2,
    checkListParent: null,
  },
  {
    id: 'cl-cat-4',
    type: CheckListType.Mandatory,
    name: 'Seguridad y Logística Personal',
    description: '',
    order: 3,
    checkListParent: null,
  },
  {
    id: 'cl-cat-5',
    type: CheckListType.Mandatory,
    name: 'Tabla de Variables Típicas a Registrar',
    description: 'Variables, punto de medición y herramienta sugerida.',
    order: 4,
    checkListParent: null,
  },
  // Children cat 1
  { id: 'cl-1-1', type: CheckListType.Mandatory, name: 'Cinta diamétrica', description: 'Para medir el DAP (Diámetro a la Altura del Pecho, 1.30 m).', order: 0, checkListParent: 'cl-cat-1' },
  { id: 'cl-1-2', type: CheckListType.Mandatory, name: 'Cinta métrica convencional (30-50 m)', description: 'Para distancias horizontales y radios de copa.', order: 1, checkListParent: 'cl-cat-1' },
  { id: 'cl-1-3', type: CheckListType.Mandatory, name: 'Hipsómetro (Laser o Vertex) o Eclímetro', description: 'Para medir la altura total y comercial.', order: 2, checkListParent: 'cl-cat-1' },
  { id: 'cl-1-4', type: CheckListType.Mandatory, name: 'Cuerdas o cintas de marcado', description: 'Para delimitar parcelas.', order: 3, checkListParent: 'cl-cat-1' },
  { id: 'cl-1-5', type: CheckListType.Mandatory, name: 'GPS de precisión', description: 'Para georreferenciar cada individuo o los vértices de la parcela.', order: 4, checkListParent: 'cl-cat-1' },
  { id: 'cl-1-6', type: CheckListType.Optional, name: 'Calibrador (Pie de rey)', description: 'Si se miden plántulas o diámetros de ramas pequeñas.', order: 5, checkListParent: 'cl-cat-1' },
  // Children cat 2
  { id: 'cl-2-1', type: CheckListType.Mandatory, name: 'Libreta de campo impermeable (tipo Rite in the Rain)', description: 'Fundamental para no perder datos por lluvia o humedad.', order: 0, checkListParent: 'cl-cat-2' },
  { id: 'cl-2-2', type: CheckListType.Mandatory, name: 'Formularios de campo pre-impresos', description: 'Con columnas para ID, especie, DAP, altura, estado fitosanitario y observaciones.', order: 1, checkListParent: 'cl-cat-2' },
  { id: 'cl-2-3', type: CheckListType.Optional, name: 'Placas de aluminio o etiquetas de PVC', description: 'Para identificar los árboles permanentemente.', order: 2, checkListParent: 'cl-cat-2' },
  { id: 'cl-2-4', type: CheckListType.Optional, name: 'Pintura forestal o crayones industriales', description: 'Para marcación temporal.', order: 3, checkListParent: 'cl-cat-2' },
  { id: 'cl-2-5', type: CheckListType.Optional, name: 'Martillo y clavos de aluminio', description: 'Si el protocolo permite el clavado para monitoreo a largo plazo.', order: 4, checkListParent: 'cl-cat-2' },
  // Children cat 3
  { id: 'cl-3-1', type: CheckListType.Optional, name: 'Prensa botánica', description: 'Con papel periódico y cartones para secado de muestras.', order: 0, checkListParent: 'cl-cat-3' },
  { id: 'cl-3-2', type: CheckListType.Optional, name: 'Tijeras de podar de altura', description: 'Para recolectar muestras botánicas de la copa.', order: 1, checkListParent: 'cl-cat-3' },
  { id: 'cl-3-3', type: CheckListType.Optional, name: 'Alcohol al 70%', description: 'Para preservar muestras en bolsas herméticas.', order: 2, checkListParent: 'cl-cat-3' },
  { id: 'cl-3-4', type: CheckListType.Mandatory, name: 'Cámara fotográfica', description: 'Para registrar la arquitectura del árbol y detalles de corteza/hojas.', order: 3, checkListParent: 'cl-cat-3' },
  { id: 'cl-3-5', type: CheckListType.Optional, name: 'Lupa de mano (10x)', description: 'Para observar caracteres diagnósticos en campo.', order: 4, checkListParent: 'cl-cat-3' },
  // Children cat 4
  { id: 'cl-4-1', type: CheckListType.Mandatory, name: 'Equipo de Protección Individual (EPI)', description: 'Casco, botas de campo con buen agarre y chaleco reflectivo.', order: 0, checkListParent: 'cl-cat-4' },
  { id: 'cl-4-2', type: CheckListType.Mandatory, name: 'Machete con funda', description: 'Para limpieza de senderos o acceso al fuste.', order: 1, checkListParent: 'cl-cat-4' },
  { id: 'cl-4-3', type: CheckListType.Mandatory, name: 'Botiquín de primeros auxilios', description: 'Incluyendo suero antiofídico (si aplica), antihistamínicos y desinfectantes.', order: 2, checkListParent: 'cl-cat-4' },
  { id: 'cl-4-4', type: CheckListType.Mandatory, name: 'Comunicación', description: 'Radio de corto alcance o teléfono satelital si no hay cobertura.', order: 3, checkListParent: 'cl-cat-4' },
  { id: 'cl-4-5', type: CheckListType.Mandatory, name: 'Mapas físicos y digitales', description: 'Cargados en aplicaciones como Avenza Maps o Locus Map.', order: 4, checkListParent: 'cl-cat-4' },
  // Children cat 5 (variables)
  { id: 'cl-5-1', type: CheckListType.Mandatory, name: 'DAP', description: '1.30 m desde el suelo - Cinta diamétrica', order: 0, checkListParent: 'cl-cat-5' },
  { id: 'cl-5-2', type: CheckListType.Mandatory, name: 'Altura Total', description: 'Desde la base hasta el ápice - Hipsómetro / Eclímetro', order: 1, checkListParent: 'cl-cat-5' },
  { id: 'cl-5-3', type: CheckListType.Mandatory, name: 'Diámetro de Copa', description: 'Dos ejes perpendiculares - Cinta métrica', order: 2, checkListParent: 'cl-cat-5' },
  { id: 'cl-5-4', type: CheckListType.Mandatory, name: 'Coordenadas', description: 'Base del fuste - GPS', order: 3, checkListParent: 'cl-cat-5' },
]

const seedUsers: User[] = [
  { id: 'u-1', name: 'Usuario Campo' },
  { id: 'u-2', name: 'Técnico Forestal' },
  { id: 'u-3', name: 'Supervisor' },
]

const seedFieldWorks: FieldWork[] = [
  {
    id: 'fw-1',
    type: FieldWorkType.Form,
    name: 'Salida Alométrica – Q1',
    description: 'Inventario forestal y medición alométrica primer trimestre.',
    start_date: ts('2025-03-01T08:00:00'),
    end_date: ts('2025-03-05T18:00:00'),
  },
  {
    id: 'fw-2',
    type: FieldWorkType.Form,
    name: 'Inventario Piloto',
    description: 'Salida piloto para validar protocolo y lista de chequeo.',
    start_date: ts('2025-02-20T07:00:00'),
    end_date: ts('2025-02-21T17:00:00'),
  },
]

// Mutable in-memory stores (clone so we don't mutate seed arrays)
const fieldWorks = new Map<string, FieldWork>(
  seedFieldWorks.map((fw) => [fw.id, { ...fw }])
)
const checkLists = new Map<string, CheckList>(
  seedCheckLists.map((cl) => [cl.id, { ...cl }])
)
const users = new Map<string, User>(seedUsers.map((u) => [u.id, { ...u }]))
const userFieldWorks = new Map<string, UserFieldWork>()
const fieldWorkCheckLists = new Map<string, FieldWorkCheckList>()
const userCheckLists = new Map<string, UserCheckList>()

// Seed junctions: assign u-1 to both fieldworks; attach full checklist to fw-1 and fw-2
const seedUserFieldWorks: UserFieldWork[] = [
  { id: 'ufw-1', fieldWork: 'fw-1', user: 'u-1' },
  { id: 'ufw-2', fieldWork: 'fw-1', user: 'u-2' },
  { id: 'ufw-3', fieldWork: 'fw-2', user: 'u-1' },
]
seedUserFieldWorks.forEach((ufw) => userFieldWorks.set(ufw.id, { ...ufw }))

// Attach all checklist nodes (categories + items) to fw-1 and fw-2
let fwclId = 0
seedCheckLists.forEach((cl) => {
  ;['fw-1', 'fw-2'].forEach((fwId) => {
    const id_ = `fwcl-${fwclId++}`
    fieldWorkCheckLists.set(id_, { id: id_, fieldWork: fwId, checkList: cl.id })
  })
})

// UserCheckList: mock user u-1 has first 5 leaf items achieved on fw-1
const leafIds = seedCheckLists.filter((c) => c.checkListParent != null).map((c) => c.id)
leafIds.slice(0, 5).forEach((checkListId, i) => {
  userCheckLists.set(`ucl-${i}`, {
    id: `ucl-${i}`,
    user_achive_it: true,
    user: 'u-1',
    checkList: checkListId,
    fieldWork: 'fw-1',
  })
})

export function getStore() {
  return {
    fieldWorks,
    checkLists,
    users,
    userFieldWorks,
    fieldWorkCheckLists,
    userCheckLists,
  }
}

export function nextId(prefix: string): string {
  return `${prefix}-${id()}`
}
