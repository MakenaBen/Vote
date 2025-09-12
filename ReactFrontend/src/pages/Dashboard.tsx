import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import type { Election } from '../types'
import api from '../services/api'
import { Calendar, Clock, CheckCircle, AlertCircle, Vote, Users } from 'lucide-react'
import { format } from 'date-fns'

const Dashboard = () => {
  const { user } = useAuth()
  const [activeElections, setActiveElections] = useState<Election[]>([])
  const [upcomingElections, setUpcomingElections] = useState<Election[]>([])
  const [completedElections, setCompletedElections] = useState<Election[]>([])
  const [userVotes, setUserVotes] = useState<number[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [electionsResponse, votesResponse] = await Promise.all([
        api.get('/elections/'),
        api.get('/votes/my-votes/'),
      ])

      const elections = electionsResponse.data
      const votes = votesResponse.data

      // Categorize elections
      const now = new Date()
      const active = elections.filter((e: Election) =>
        new Date(e.start_date) <= now && new Date(e.end_date) >= now
      )
      const upcoming = elections.filter((e: Election) =>
        new Date(e.start_date) > now
      )
      const completed = elections.filter((e: Election) =>
        new Date(e.end_date) < now
      )

      setActiveElections(active)
      setUpcomingElections(upcoming)
      setCompletedElections(completed)
      setUserVotes(votes.map((v: any) => v.election))
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const hasVoted = (electionId: number) => userVotes.includes(electionId)

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.first_name || user?.username}!
        </h1>
        <p className="text-gray-600 mt-2">
          Here's an overview of your voting dashboard
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Vote className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Elections</p>
              <p className="text-2xl font-semibold text-gray-900">{activeElections.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-orange-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Upcoming</p>
              <p className="text-2xl font-semibold text-gray-900">{upcomingElections.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <CheckCircle className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Votes Cast</p>
              <p className="text-2xl font-semibold text-gray-900">{userVotes.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-semibold text-gray-900">{completedElections.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Active Elections */}
      {activeElections.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Active Elections</h2>
          <div className="grid gap-4">
            {activeElections.map((election) => (
              <div key={election.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {election.title}
                    </h3>
                    <p className="text-gray-600 mb-4">{election.description}</p>
                    <div className="flex items-center text-sm text-gray-500 mb-4">
                      <Calendar className="h-4 w-4 mr-1" />
                      Ends: {format(new Date(election.end_date), 'PPP')}
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-600">
                        {election.total_votes} votes cast
                      </span>
                      <span className="text-sm text-gray-600">
                        {election.candidates.length} candidates
                      </span>
                    </div>
                  </div>
                  <div className="ml-6 flex flex-col items-end space-y-2">
                    {hasVoted(election.id) ? (
                      <div className="flex items-center text-green-600">
                        <CheckCircle className="h-5 w-5 mr-1" />
                        <span className="text-sm font-medium">Voted</span>
                      </div>
                    ) : (
                      <div className="flex items-center text-orange-600">
                        <AlertCircle className="h-5 w-5 mr-1" />
                        <span className="text-sm font-medium">Pending</span>
                      </div>
                    )}
                    <div className="space-x-2">
                      <Link
                        to={`/results/${election.id}`}
                        className="text-blue-600 hover:text-blue-500 text-sm font-medium"
                      >
                        View Results
                      </Link>
                      {!hasVoted(election.id) && (
                        <Link
                          to={`/vote/${election.id}`}
                          className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-700 transition-colors"
                        >
                          Vote Now
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Elections */}
      {upcomingElections.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Upcoming Elections</h2>
          <div className="grid gap-4">
            {upcomingElections.map((election) => (
              <div key={election.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {election.title}
                    </h3>
                    <p className="text-gray-600 mb-4">{election.description}</p>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      Starts: {format(new Date(election.start_date), 'PPP')}
                    </div>
                  </div>
                  <div className="ml-6">
                    <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium">
                      Upcoming
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {completedElections.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Elections</h2>
          <div className="grid gap-4">
            {completedElections.slice(0, 3).map((election) => (
              <div key={election.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {election.title}
                    </h3>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      Ended: {format(new Date(election.end_date), 'PPP')}
                    </div>
                  </div>
                  <div className="ml-6 flex items-center space-x-4">
                    {hasVoted(election.id) && (
                      <div className="flex items-center text-green-600">
                        <CheckCircle className="h-5 w-5 mr-1" />
                        <span className="text-sm font-medium">Participated</span>
                      </div>
                    )}
                    <Link
                      to={`/results/${election.id}`}
                      className="text-blue-600 hover:text-blue-500 text-sm font-medium"
                    >
                      View Results
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {activeElections.length === 0 && upcomingElections.length === 0 && completedElections.length === 0 && (
        <div className="text-center py-12">
          <Vote className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No elections available</h3>
          <p className="text-gray-600">
            Check back later for upcoming elections.
          </p>
        </div>
      )}
    </div>
  )
}

export default Dashboard