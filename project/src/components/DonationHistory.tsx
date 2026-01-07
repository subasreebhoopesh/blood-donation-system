import { useState, useEffect } from 'react';
import { Plus, Calendar, MapPin, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Donation } from '../types/database';

export default function DonationHistory() {
  const { profile } = useAuth();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    donation_date: new Date().toISOString().split('T')[0],
    units: 1,
    hospital_name: '',
    notes: '',
  });

  useEffect(() => {
    fetchDonations();
  }, [profile]);

  const fetchDonations = async () => {
    if (!profile) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('donations')
      .select('*')
      .eq('donor_id', profile.id)
      .order('donation_date', { ascending: false });

    if (!error && data) {
      setDonations(data);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const { error } = await supabase.from('donations').insert({
      donor_id: profile.id,
      ...formData,
      request_id: null,
    });

    if (!error) {
      await supabase
        .from('profiles')
        .update({ last_donation_date: formData.donation_date })
        .eq('id', profile.id);

      setShowForm(false);
      setFormData({
        donation_date: new Date().toISOString().split('T')[0],
        units: 1,
        hospital_name: '',
        notes: '',
      });
      fetchDonations();
    }
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Loading donation history...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">My Donation History</h2>
          <p className="text-sm text-gray-600 mt-1">
            Total donations: {donations.length} | Total units: {donations.reduce((sum, d) => sum + d.units, 0)}
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Cancel' : 'Add Donation'}</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 p-6 rounded-lg border space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Donation Date</label>
              <input
                type="date"
                value={formData.donation_date}
                onChange={(e) => setFormData({ ...formData, donation_date: e.target.value })}
                max={new Date().toISOString().split('T')[0]}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Units Donated</label>
              <input
                type="number"
                min="1"
                value={formData.units}
                onChange={(e) => setFormData({ ...formData, units: parseInt(e.target.value) })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Hospital Name</label>
              <input
                type="text"
                value={formData.hospital_name}
                onChange={(e) => setFormData({ ...formData, hospital_name: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="Any additional notes about this donation..."
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
          >
            Add Donation
          </button>
        </form>
      )}

      <div className="space-y-4">
        {donations.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p>No donation history yet</p>
            <p className="text-sm mt-1">Add your first donation to start tracking your contributions</p>
          </div>
        ) : (
          donations.map((donation) => (
            <div key={donation.id} className="bg-white border rounded-lg p-5 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center space-x-3">
                    <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-semibold">
                      {donation.units} unit(s)
                    </span>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(donation.donation_date).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="w-4 h-4 mr-1" />
                    {donation.hospital_name}
                  </div>

                  {donation.notes && (
                    <p className="text-sm text-gray-700 mt-2">{donation.notes}</p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
