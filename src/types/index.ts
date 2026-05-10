export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'member';
  phone: string | null;
  address: string | null;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  equipment_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Equipment {
  id: number;
  category_id: number;
  category?: Category;
  name: string;
  code: string;
  description: string | null;
  status: 'available' | 'in_use' | 'maintenance' | 'retired';
  condition: 'excellent' | 'good' | 'fair' | 'poor';
  image: string | null;
  quantity: number;
  daily_rate: string;
  created_at: string;
  updated_at: string;
}

export interface Room {
  id: number;
  name: string;
  code: string;
  description: string | null;
  capacity: number;
  facilities: string[] | null;
  status: 'available' | 'occupied' | 'maintenance';
  image: string | null;
  hourly_rate: string;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: number;
  user_id: number;
  user?: User;
  bookable_type: string;
  bookable_id: number;
  bookable?: Equipment | Room;
  start_time: string;
  end_time: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  notes: string | null;
  admin_notes: string | null;
  approved_by: number | null;
  approver?: User;
  check_ins?: CheckIn[];
  created_at: string;
  updated_at: string;
}

export interface CheckIn {
  id: number;
  booking_id: number;
  user_id: number;
  user?: User;
  type: 'check_in' | 'check_out';
  checked_at: string;
  condition_notes: string | null;
  photo_evidence: string | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_users: number;
  total_members: number;
  total_equipment: number;
  available_equipment: number;
  total_rooms: number;
  available_rooms: number;
  total_bookings: number;
  pending_bookings: number;
  active_bookings: number;
  total_checkins: number;
  recent_bookings: RecentBooking[];
}

export interface RecentBooking {
  id: number;
  user_name: string;
  bookable_type: string;
  bookable_name: string;
  status: string;
  start_time: string;
  created_at: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface AuthResponse {
  user: User;
  token: string;
  token_type: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  phone?: string;
  address?: string;
}
