import type { Customer } from '@/types/user.types'
import { daysAgo } from '@/utils/time'

export interface DemoUserRecord extends Customer {
  /** SHA-256 of `velvetbean:{email}:{password}` — demo only; real hashing (argon2/bcrypt) belongs on the server. */
  passwordHash: string | null
}

export const DEMO_CREDENTIALS = {
  customer: { email: 'demo@velvetbean.coffee', password: 'Coffee@123' },
  admin: { email: 'admin@velvetbean.coffee', password: 'Admin@123' },
} as const

const customer = (
  id: string,
  name: string,
  email: string,
  mobile: string,
  joinedDaysAgo: number,
  passwordHash: string | null = null,
): DemoUserRecord => ({
  id,
  name,
  email,
  mobile,
  role: 'customer',
  addresses: [],
  isActive: true,
  createdAt: daysAgo(joinedDaysAgo).toISOString(),
  passwordHash,
})

export const DEMO_USERS: DemoUserRecord[] = [
  {
    id: 'usr_admin',
    name: 'Aarav Mehta',
    email: DEMO_CREDENTIALS.admin.email,
    mobile: '9876500001',
    role: 'admin',
    addresses: [],
    isActive: true,
    createdAt: daysAgo(400).toISOString(),
    passwordHash: 'b95f11a77b84547b920268e88105631a714cd87c7a00221aa0a966eb825f419e',
  },
  {
    ...customer('usr_demo', 'Ananya Rao', DEMO_CREDENTIALS.customer.email, '9876543210', 120,
      'c6e03fa2b6657b5de4002e99f3ee7caf69515fffc57e4349078e22b769da6f5f'),
    addresses: [
      {
        id: 'adr_demo_home',
        label: 'Home',
        fullName: 'Ananya Rao',
        mobile: '9876543210',
        line1: 'Flat 402, Lotus Residency',
        line2: '7th Cross, HAL 2nd Stage',
        landmark: 'Near Indiranagar Metro',
        city: 'Bengaluru',
        pincode: '560038',
        isDefault: true,
      },
      {
        id: 'adr_demo_work',
        label: 'Work',
        fullName: 'Ananya Rao',
        mobile: '9876543210',
        line1: 'Prestige Tech Park, Tower B',
        line2: 'Outer Ring Road, Marathahalli',
        city: 'Bengaluru',
        pincode: '560103',
        isDefault: false,
      },
    ],
  },
  customer('usr_priya', 'Priya Sharma', 'priya.sharma@example.com', '9810011223', 90,
    '2689007462b1b6b97ef6000662e02cb974f79b581f37adde9c96e7cb9c819f54'),
  customer('usr_rohan', 'Rohan Iyer', 'rohan.iyer@example.com', '9822334455', 75),
  customer('usr_kabir', 'Kabir Singh', 'kabir.singh@example.com', '9833445566', 60),
  customer('usr_meera', 'Meera Nair', 'meera.nair@example.com', '9844556677', 44),
  customer('usr_arjun', 'Arjun Kapoor', 'arjun.k@example.com', '9855667788', 30),
  customer('usr_sana', 'Sana Qureshi', 'sana.q@example.com', '9866778899', 18),
  customer('usr_dev', 'Dev Malhotra', 'dev.m@example.com', '9877889900', 9),
]
