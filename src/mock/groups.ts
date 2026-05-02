
export interface Group {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  adminId: string;
  members: string[];
  createdAt: string;
  avatar: string | null;
}

export const mockGroups: Group[] = [
  {
    id: 'g1',
    name: 'Q2 Sprint Team',
    description: 'Engineering sprint coordination for Q2',
    createdBy: 'u1',
    adminId: 'u1',
    members: ['u1', 'u2', 'u4'],
    createdAt: '2024-04-01T09:00:00Z',
    avatar: null,
  },
  {
    id: 'g2',
    name: 'Brand & Design',
    description: 'Brand refresh and design system',
    createdBy: 'u2',
    adminId: 'u2',
    members: ['u2', 'u3', 'u6'],
    createdAt: '2024-03-20T10:00:00Z',
    avatar: null,
  },
  {
    id: 'g3',
    name: 'Marketing Ops',
    description: 'Campaign planning and outreach',
    createdBy: 'u1',
    adminId: 'u1',
    members: ['u1', 'u3', 'u5'],
    createdAt: '2024-03-10T11:00:00Z',
    avatar: null,
  },
];
