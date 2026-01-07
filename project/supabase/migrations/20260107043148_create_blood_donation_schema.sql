/*
  # Blood Donation App Schema

  ## Overview
  Complete database schema for a blood donation application that connects donors with people in need of blood.

  ## New Tables
  
  ### 1. `profiles`
  Extended user profile information for blood donors:
    - `id` (uuid, primary key) - Links to auth.users
    - `full_name` (text) - Donor's full name
    - `blood_type` (text) - Blood type (A+, A-, B+, B-, AB+, AB-, O+, O-)
    - `phone` (text) - Contact phone number
    - `city` (text) - City/location
    - `state` (text) - State/province
    - `date_of_birth` (date) - Date of birth
    - `last_donation_date` (timestamptz) - Last time they donated blood
    - `is_available` (boolean) - Whether they're available to donate
    - `created_at` (timestamptz) - Account creation timestamp
    - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `blood_requests`
  Blood donation requests from hospitals or individuals:
    - `id` (uuid, primary key)
    - `requester_id` (uuid) - User who created the request
    - `patient_name` (text) - Name of patient needing blood
    - `blood_type` (text) - Required blood type
    - `units_needed` (integer) - Number of units needed
    - `urgency` (text) - LOW, MEDIUM, HIGH, CRITICAL
    - `hospital_name` (text) - Hospital name
    - `city` (text) - City/location
    - `state` (text) - State/province
    - `contact_phone` (text) - Contact number
    - `description` (text) - Additional details
    - `status` (text) - OPEN, FULFILLED, CANCELLED
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)

  ### 3. `donations`
  Track completed donations:
    - `id` (uuid, primary key)
    - `donor_id` (uuid) - Reference to profiles
    - `request_id` (uuid) - Reference to blood_requests (nullable)
    - `donation_date` (timestamptz) - When donation occurred
    - `units` (integer) - Units donated
    - `hospital_name` (text) - Where donation was made
    - `notes` (text) - Additional notes
    - `created_at` (timestamptz)

  ## Security
  Row Level Security (RLS) is enabled on all tables with appropriate policies:
  - Users can view their own profiles and update them
  - All authenticated users can view blood requests
  - Only request creators can update/delete their requests
  - Donors can view donation history
  - All users can search for available donors
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  blood_type text NOT NULL CHECK (blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  phone text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  date_of_birth date NOT NULL,
  last_donation_date timestamptz,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create blood_requests table
CREATE TABLE IF NOT EXISTS blood_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  patient_name text NOT NULL,
  blood_type text NOT NULL CHECK (blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  units_needed integer NOT NULL CHECK (units_needed > 0),
  urgency text NOT NULL CHECK (urgency IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')) DEFAULT 'MEDIUM',
  hospital_name text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  contact_phone text NOT NULL,
  description text,
  status text NOT NULL CHECK (status IN ('OPEN', 'FULFILLED', 'CANCELLED')) DEFAULT 'OPEN',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create donations table
CREATE TABLE IF NOT EXISTS donations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  request_id uuid REFERENCES blood_requests(id) ON DELETE SET NULL,
  donation_date timestamptz NOT NULL DEFAULT now(),
  units integer NOT NULL CHECK (units > 0) DEFAULT 1,
  hospital_name text NOT NULL,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Blood requests policies
CREATE POLICY "Anyone can view open blood requests"
  ON blood_requests FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create requests"
  ON blood_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Requesters can update own requests"
  ON blood_requests FOR UPDATE
  TO authenticated
  USING (auth.uid() = requester_id)
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Requesters can delete own requests"
  ON blood_requests FOR DELETE
  TO authenticated
  USING (auth.uid() = requester_id);

-- Donations policies
CREATE POLICY "Donors can view own donations"
  ON donations FOR SELECT
  TO authenticated
  USING (donor_id IN (SELECT id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Donors can insert own donations"
  ON donations FOR INSERT
  TO authenticated
  WITH CHECK (donor_id IN (SELECT id FROM profiles WHERE id = auth.uid()));

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_profiles_blood_type ON profiles(blood_type);
CREATE INDEX IF NOT EXISTS idx_profiles_city ON profiles(city);
CREATE INDEX IF NOT EXISTS idx_profiles_is_available ON profiles(is_available);
CREATE INDEX IF NOT EXISTS idx_blood_requests_blood_type ON blood_requests(blood_type);
CREATE INDEX IF NOT EXISTS idx_blood_requests_status ON blood_requests(status);
CREATE INDEX IF NOT EXISTS idx_blood_requests_urgency ON blood_requests(urgency);
CREATE INDEX IF NOT EXISTS idx_donations_donor_id ON donations(donor_id);
CREATE INDEX IF NOT EXISTS idx_donations_request_id ON donations(request_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_blood_requests_updated_at
  BEFORE UPDATE ON blood_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();