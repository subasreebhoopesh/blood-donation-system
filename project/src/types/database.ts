export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type Urgency = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type RequestStatus = 'OPEN' | 'FULFILLED' | 'CANCELLED';

export interface Profile {
  id: string;
  full_name: string;
  blood_type: BloodType;
  phone: string;
  city: string;
  state: string;
  date_of_birth: string;
  last_donation_date: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface BloodRequest {
  id: string;
  requester_id: string;
  patient_name: string;
  blood_type: BloodType;
  units_needed: number;
  urgency: Urgency;
  hospital_name: string;
  city: string;
  state: string;
  contact_phone: string;
  description: string | null;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
}

export interface Donation {
  id: string;
  donor_id: string;
  request_id: string | null;
  donation_date: string;
  units: number;
  hospital_name: string;
  notes: string | null;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Profile, 'id' | 'created_at' | 'updated_at'>>;
      };
      blood_requests: {
        Row: BloodRequest;
        Insert: Omit<BloodRequest, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<BloodRequest, 'id' | 'requester_id' | 'created_at' | 'updated_at'>>;
      };
      donations: {
        Row: Donation;
        Insert: Omit<Donation, 'id' | 'created_at'>;
        Update: Partial<Omit<Donation, 'id' | 'donor_id' | 'created_at'>>;
      };
    };
  };
}
