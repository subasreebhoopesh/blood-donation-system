import { useState } from 'react';
import { LogOut, Droplet, Heart, Search, History, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { calculateAge, formatAge } from '../utils/age';
import BloodRequests from './BloodRequests';
import DonorSearch from './DonorSearch';
import DonationHistory from './DonationHistory';

type Tab = 'requests' | 'search' | 'history';

export default function Dashboard() {
  const { profile, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('requests');

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-red-600 p-2 rounded-lg">
                <Droplet className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Blood Donation</h1>
                <p className="text-xs text-gray-500">{profile.full_name}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-2 bg-red-50 px-4 py-2 rounded-lg">
                <Heart className="w-5 h-5 text-red-600" />
                <span className="text-sm font-semibold text-red-600">{profile.blood_type}</span>
              </div>
              <div className="hidden md:flex items-center space-x-2 bg-gray-50 px-4 py-2 rounded-lg">
                <Calendar className="w-4 h-4 text-gray-600" />
                <span className="text-sm text-gray-700">{formatAge(calculateAge(profile.date_of_birth))}</span>
              </div>
              <button
                onClick={signOut}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline text-sm">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('requests')}
              className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === 'requests'
                  ? 'text-red-600 border-b-2 border-red-600 bg-red-50'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <Heart className="w-4 h-4" />
                <span>Blood Requests</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === 'search'
                  ? 'text-red-600 border-b-2 border-red-600 bg-red-50'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <Search className="w-4 h-4" />
                <span>Find Donors</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === 'history'
                  ? 'text-red-600 border-b-2 border-red-600 bg-red-50'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <History className="w-4 h-4" />
                <span>My History</span>
              </div>
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'requests' && <BloodRequests />}
            {activeTab === 'search' && <DonorSearch />}
            {activeTab === 'history' && <DonationHistory />}
          </div>
        </div>
      </div>
    </div>
  );
}
