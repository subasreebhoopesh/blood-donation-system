import { useState, useEffect } from 'react';
import { Search, MapPin, Phone, User, CheckCircle, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { calculateAge, formatAge } from '../utils/age';
import type { Profile, BloodType } from '../types/database';

const BLOOD_TYPES: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function DonorSearch() {
  const [donors, setDonors] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    blood_type: '' as BloodType | '',
    city: '',
    state: '',
    min_age: '',
    max_age: '',
  });

  useEffect(() => {
    searchDonors();
  }, []);

  const searchDonors = async () => {
    setLoading(true);
    let query = supabase
      .from('profiles')
      .select('*')
      .eq('is_available', true);

    if (filters.blood_type) {
      query = query.eq('blood_type', filters.blood_type);
    }
    if (filters.city) {
      query = query.ilike('city', `%${filters.city}%`);
    }
    if (filters.state) {
      query = query.ilike('state', `%${filters.state}%`);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (!error && data) {
      // Filter by age range on the client side since we need to calculate age
      let filteredData = data;
      
      if (filters.min_age) {
        const minAge = parseInt(filters.min_age);
        filteredData = filteredData.filter(donor => calculateAge(donor.date_of_birth) >= minAge);
      }
      
      if (filters.max_age) {
        const maxAge = parseInt(filters.max_age);
        filteredData = filteredData.filter(donor => calculateAge(donor.date_of_birth) <= maxAge);
      }
      
      setDonors(filteredData);
    }
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchDonors();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Find Blood Donors</h2>

      <form onSubmit={handleSearch} className="bg-gray-50 p-6 rounded-lg border">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Blood Type</label>
            <select
              value={filters.blood_type}
              onChange={(e) => setFilters({ ...filters, blood_type: e.target.value as BloodType })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="">All Types</option>
              {BLOOD_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
            <input
              type="text"
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
              placeholder="Enter city"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
            <input
              type="text"
              value={filters.state}
              onChange={(e) => setFilters({ ...filters, state: e.target.value })}
              placeholder="Enter state"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Min Age</label>
            <input
              type="number"
              min="18"
              max="100"
              value={filters.min_age}
              onChange={(e) => setFilters({ ...filters, min_age: e.target.value })}
              placeholder="18"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Age</label>
            <input
              type="number"
              min="18"
              max="100"
              value={filters.max_age}
              onChange={(e) => setFilters({ ...filters, max_age: e.target.value })}
              placeholder="100"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? 'Searching...' : 'Search'}</span>
            </button>
          </div>
        </div>
      </form>

      <div className="space-y-4">
        {donors.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Search className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p>No donors found matching your criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {donors.map((donor) => (
              <div key={donor.id} className="bg-white border rounded-lg p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="bg-red-100 p-2 rounded-full">
                      <User className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{donor.full_name}</h3>
                      <span className="bg-red-100 text-red-800 px-2 py-0.5 rounded text-xs font-semibold inline-block mt-1">
                        {donor.blood_type}
                      </span>
                    </div>
                  </div>
                  {donor.is_available && (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  )}
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span>{formatAge(calculateAge(donor.date_of_birth))}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4" />
                    <span>{donor.city}, {donor.state}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4" />
                    <span>{donor.phone}</span>
                  </div>
                  {donor.last_donation_date && (
                    <p className="text-xs text-gray-500 mt-2">
                      Last donation: {new Date(donor.last_donation_date).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
