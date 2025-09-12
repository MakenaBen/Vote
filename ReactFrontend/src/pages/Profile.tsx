import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { User, Mail, Calendar, Shield, Vote, CheckCircle } from 'lucide-react'
import api from '../services/api'
import { format } from 'date-fns'

interface UserVote {
  id: number
  election: {
    id: number
    title: string
    end_date: string
  }
  timestamp: string
  is_verified: boolean
}

const Profile = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [userVotes, setUserVotes] = useState<UserVote[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalVotes: 0,
    verifiedVotes: 0,
    participationRate: 0,
  })

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchUserData()
  }, [user])

  const fetchUserData = async () => {
    try {
      const [votesResponse, electionsResponse] = await Promise.all([
        api.get('/votes/my-votes/'),
        api.get('/elections/'),
      ])

      const votes = votesResponse.data
      const elections = electionsResponse.data

      setUserVotes(votes)

      // Calculate stats
      const totalVotes = votes.length
      const verifiedVotes = votes.filter((v: UserVote) => v.is_verified).length
      const totalElections = elections.filter((e: any) =>
        new Date(e.end_date) < new Date()
      ).length
      const participationRate = totalElections > 0 ? Math.round((totalVotes / totalElections) * 100) : 0

      setStats({
        totalVotes,
        verifiedVotes,
        participationRate,
      })
    } catch (error) {
      console.error('Error fetching user data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return null
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Profile header */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex items-start justify-between">
          <div className="flex items-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mr-6">
              <User className="h-10 w-10 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {user.first_name} {user.last_name}
              </h1>
              <p className="text-gray-600 mb-2">@{user.username}</p>
              <div className="flex items-center text-gray-600">
                <Mail className="h-4 w-4 mr-1" />
                <span className="text-sm">{user.email}</span>
              </div>
            </div>
          </div>

          {user.is_staff && (
            <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
              Administrator
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Vote className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Votes</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalVotes}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Shield className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Verified Votes</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.verifiedVotes}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <CheckCircle className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Participation Rate</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.participationRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Voting History */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Voting History</h2>

        {userVotes.length === 0 ? (
          <div className="text-center py-8">
            <Vote className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">You haven't voted in any elections yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {userVotes.map((vote) => (
              <div key={vote.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {vote.election.title}
                    </h3>
                    <div className="flex items-center text-sm text-gray-600 mb-2">
                      <Calendar className="h-4 w-4 mr-1" />
                      Voted on {format(new Date(vote.timestamp), 'PPP')}
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    {vote.is_verified ? (
                      <div className="flex items-center text-green-600">
                        <Shield className="h-4 w-4 mr-1" />
                        <span className="text-sm font-medium">Verified</span>
                      </div>
                    ) : (
                      <div className="flex items-center text-orange-600">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span className="text-sm font-medium">Pending</span>
                      </div>
                    )}

                    <button
                      onClick={() => navigate(`/results/${vote.election.id}`)}
                      className="text-blue-600 hover:text-blue-500 text-sm font-medium"
                    >
                      View Results
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Account actions */}
      <div className="bg-white rounded-lg shadow-md p-6 mt-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Account Settings</h2>

        <div className="space-y-4">
          <div className="flex justify-between items-center py-3 border-b border-gray-200">
            <div>
              <h3 className="font-medium text-gray-900">Privacy & Security</h3>
              <p className="text-sm text-gray-600">
                Your votes are anonymous and cryptographically secured
              </p>
            </div>
            <Shield className="h-5 w-5 text-green-600" />
          </div>

          <div className="flex justify-between items-center py-3 border-b border-gray-200">
            <div>
              <h3 className="font-medium text-gray-900">Notification Settings</h3>
              <p className="text-sm text-gray-600">
                Manage your election and voting notifications
              </p>
            </div>
            <button className="text-blue-600 hover:text-blue-500 text-sm font-medium">
              Configure
            </button>
          </div>

          <div className="flex justify-between items-center py-3">
            <div>
              <h3 className="font-medium text-red-600">Sign Out</h3>
              <p className="text-sm text-gray-600">
                Sign out of your account on this device
              </p>
            </div>
            <button
              onClick={logout}
              className="bg-red-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-red-700 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile