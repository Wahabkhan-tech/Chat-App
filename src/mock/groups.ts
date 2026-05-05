
export interface GroupSettings {
  mode: 'open' | 'readonly' | 'announcement';
  allowMemberInvite: boolean;
  allowMemberLeave: boolean;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  admins: string[]; // Changed from adminId: string to admins: string[]
  members: string[];
  createdAt: string;
  avatar: string | null;
  settings?: GroupSettings;
  muted?: boolean;
}

export const mockGroups: Group[] = [
  {
    id: 'g1',
    name: 'Q2 Sprint Team',
    description: 'Engineering sprint coordination for Q2',
    createdBy: 'u1',
    admins: ['u1'],
    members: ['u1', 'u2', 'u4'],
    createdAt: '2024-04-01T09:00:00Z',
    avatar: null,
    settings: {
      mode: 'open',
      allowMemberInvite: true,
      allowMemberLeave: true,
    }
  },
  {
    id: 'g2',
    name: 'Brand & Design',
    description: 'Brand refresh and design system',
    createdBy: 'u2',
    admins: ['u2'],
    members: ['u2', 'u3', 'u6'],
    createdAt: '2024-03-20T10:00:00Z',
    avatar: null,
    settings: {
      mode: 'open',
      allowMemberInvite: false,
      allowMemberLeave: true,
    }
  },
  {
    id: 'g3',
    name: 'Marketing Ops',
    description: 'Campaign planning and outreach',
    createdBy: 'u1',
    admins: ['u1'],
    members: ['u1', 'u3', 'u5'],
    createdAt: '2024-03-10T11:00:00Z',
    avatar: null,
    settings: {
      mode: 'announcement',
      allowMemberInvite: true,
      allowMemberLeave: true,
    }
  },
];
