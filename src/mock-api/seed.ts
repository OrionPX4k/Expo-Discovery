/**
 * Les données de départ du faux serveur. Elles reprennent les maquettes Figma
 * (Floristería Rosa, Atelier Lune, les tâches de l'écran « Tâches »).
 */

export interface Account {
  email: string;
  password: string;
  name: string;
  confirmed: boolean;
  mustChangePassword: boolean;
}

export interface Business {
  id: string;
  name: string;
  place: string;
  role: 'owner' | 'seller';
  currency: string;
  timezone: string;
  modules: string[];
  permissions: string[] | '*';
  unreadMessages: number;
  members: string[];
}

export type TaskStatus = 'in_progress' | 'assigned' | 'open' | 'unassigned' | 'done';
export type TaskFilter = 'mine' | 'offered' | 'all';

export interface Task {
  id: string;
  businessId: string;
  title: string;
  status: TaskStatus;
  mine: boolean;
  people: string[];
  /** Pour une tâche proposée à l'équipe : combien l'ont prise / combien il en faut. */
  taken: number;
  needed: number;
  /** ISO 8601, en UTC, comme l'API. */
  dueAt: string | null;
}

export interface Order {
  id: string;
  businessId: string;
  number: number;
  customer: string;
  channel: 'whatsapp' | 'instagram' | 'shop' | 'email';
  /** En centimes, comme l'API : jamais de nombre à virgule pour de l'argent. */
  totalMinor: number;
  paid: boolean;
  createdAt: string;
}

const PASSWORD = 'fleurs-du-marche';
const ALL_MODULES = [
  'work',
  'sales',
  'channels',
  'catalog',
  'customers',
  'reporting',
  'automations',
];

const hoursFromNow = (h: number) => new Date(Date.now() + h * 3_600_000).toISOString();

export function seed() {
  const accounts: Account[] = [
    {
      email: 'rosa@floristeria-rosa.es',
      password: PASSWORD,
      name: 'Rosa Delgado',
      confirmed: true,
      mustChangePassword: false,
    },
    {
      email: 'nuevo@floristeria-rosa.es',
      password: PASSWORD,
      name: 'Nuevo Empleado',
      confirmed: false,
      mustChangePassword: false,
    },
    {
      email: 'ines@atelier-lune.fr',
      password: PASSWORD,
      name: 'Inès Martin',
      confirmed: true,
      mustChangePassword: true,
    },
  ];

  const businesses: Business[] = [
    {
      id: 'floristeria-rosa',
      name: 'Floristería Rosa',
      place: 'Madrid',
      role: 'owner',
      currency: 'EUR',
      timezone: 'Europe/Madrid',
      modules: ALL_MODULES,
      permissions: '*',
      unreadMessages: 5,
      members: ['rosa@floristeria-rosa.es'],
    },
    {
      id: 'atelier-lune',
      name: 'Atelier Lune',
      place: 'Lyon',
      role: 'seller',
      currency: 'EUR',
      timezone: 'Europe/Paris',
      // Une vendeuse : pas de tableau de bord, pas de commandes, pas d'automatisations.
      modules: ['work', 'channels', 'catalog', 'customers'],
      permissions: ['work.tasks.claim', 'channels.inbox.view', 'catalog.items.view'],
      unreadMessages: 0,
      members: ['rosa@floristeria-rosa.es', 'ines@atelier-lune.fr'],
    },
  ];

  const tasks: Task[] = [
    {
      id: 't1',
      businessId: 'floristeria-rosa',
      title: 'Préparer la commande #1042',
      status: 'in_progress',
      mine: true,
      people: ['Marc', 'Inès'],
      taken: 0,
      needed: 0,
      dueAt: hoursFromNow(5),
    },
    {
      id: 't2',
      businessId: 'floristeria-rosa',
      title: 'Livrer les bouquets du mariage Ortega',
      status: 'assigned',
      mine: true,
      people: ['Hugo'],
      taken: 0,
      needed: 2,
      dueAt: hoursFromNow(30),
    },
    {
      id: 't3',
      businessId: 'floristeria-rosa',
      title: 'Compter les pivoines en chambre froide',
      status: 'open',
      mine: false,
      people: [],
      taken: 1,
      needed: 3,
      dueAt: hoursFromNow(14),
    },
    {
      id: 't4',
      businessId: 'floristeria-rosa',
      title: 'Refaire la vitrine de Noël',
      status: 'unassigned',
      mine: false,
      people: [],
      taken: 0,
      needed: 0,
      dueAt: null,
    },
    {
      id: 't5',
      businessId: 'floristeria-rosa',
      title: 'Rappeler Claire Dupont',
      status: 'done',
      mine: true,
      people: [],
      taken: 0,
      needed: 0,
      dueAt: hoursFromNow(-20),
    },
    {
      id: 't6',
      businessId: 'floristeria-rosa',
      title: 'Arroser les orchidées',
      status: 'open',
      mine: false,
      people: [],
      taken: 2,
      // Déjà complète : la prendre renvoie `work.auction_full`.
      needed: 2,
      dueAt: hoursFromNow(3),
    },
    {
      id: 't7',
      businessId: 'atelier-lune',
      title: 'Ranger la réserve',
      status: 'open',
      mine: false,
      people: [],
      taken: 0,
      needed: 1,
      dueAt: hoursFromNow(48),
    },
  ];

  const orders: Order[] = [
    {
      id: 'o1',
      businessId: 'floristeria-rosa',
      number: 1042,
      customer: 'Claire Dupont',
      channel: 'whatsapp',
      totalMinor: 4800,
      paid: false,
      createdAt: hoursFromNow(-2),
    },
    {
      id: 'o2',
      businessId: 'floristeria-rosa',
      number: 1041,
      customer: 'Familia Ortega',
      channel: 'instagram',
      totalMinor: 32050,
      paid: true,
      createdAt: hoursFromNow(-26),
    },
    {
      id: 'o3',
      businessId: 'floristeria-rosa',
      number: 1040,
      customer: 'Hotel Prado',
      channel: 'email',
      totalMinor: 125000,
      paid: true,
      createdAt: hoursFromNow(-75),
    },
  ];

  return { accounts, businesses, tasks, orders };
}
