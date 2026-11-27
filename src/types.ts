export type UserRole = "ADMIN" | "AUDITOR" | "TECHNICIAN";

export interface User {
  id: number;
  username: string;
  role: UserRole;
  is_active: boolean;
  date_joined?: string;
}

export interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  location: string;
  loaded_at: string;
  loaded_by_username: string | null;
}

export type LocationStatus = "TRANSFER" | "FREE" | "OCCUPIED";

export interface WarehouseLocation {
  code: string;
  col: string;
  row: number;
  is_transfer_point: boolean;
  status: LocationStatus;
  pallet: Pallet | null;
}

export interface WarehouseMapResponse {
  locations: WarehouseLocation[];
  summary: {
    total_storage: number;
    occupied: number;
    free: number;
  };
}

export interface ShuttleStatus {
  id: number;
  identifier: string;
  status: string;
  battery_percent: number;
  updated_at: string;
}

export interface OccupancyDay {
  date: string;
  occupied_count: number;
  free_count: number;
}

export interface MovementLog {
  id: number;
  action: "LOAD" | "UNLOAD";
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  location_code: string;
  actor_username: string | null;
  created_at: string;
}

export interface AuditorDashboardResponse {
  summary: {
    total_storage: number;
    occupied: number;
    free: number;
    occupancy_percent: number;
  };
  history: OccupancyDay[];
  pallets: Pallet[];
  movements?: MovementLog[];
}
