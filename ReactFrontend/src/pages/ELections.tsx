import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import type { Election } from '../types'
import api from '../services/api'
import { Calendar, Clock, Users, Vote, CheckCircle, AlertCircle } from 'lucide-react'
import { format, isAfter, isBefore } from 'date-fns'

const Elections = () => {
  const [elections, setElections] = useState<Election[]>([])
  const [filteredElections, setFilteredElections] = useState<Election[]>([])
  const [userVotes, setUserVotes] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'active' | 'upcoming' | 'completed'>('all')

  useEffect(() => {
    fetchElections()
  }, [])

  useEffect(() => {
    filterElections()
  }, [elections, filter])

  const fetchElections = async () => {
    try {
      const [electionsResponse, votesResponse] = await Promise.all([
        api.get('/elections/'),
        api.get('/votes/my-votes/').catch(() => ({ data: [] })), // Handle case where user is not logged in
      ])

      setElections(electionsResponse.data)
      setUserVotes(votesResponse.data.map((v: any) => v.election))
    } catch (error) {
      console.error('Error fetching elections:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterElections = () => {
    const now = new Date()
    let filtered = elections

    switch (filter) {
      case 'active':
        filtered = elections.filter(
          (e) => isBefore(new Date(e.start_date), now) && isAfter(new Date(e.end_date), now)
        )
        break
      case 'upcoming':
        filtered = elections.filter((e) => isAfter(new Date(e.start_date), now))
        break
      case 'completed':
        filtered = elections.filter((e) => isBefore(new Date(e.end_date), now))
        break
      default:
        filtered = elections
    }

    setFilteredElections(filtered)
  }

  const getElectionStatus = (election: Election) => {
    const now = new Date()
    const startDate = new Date(election.start_date)
    const endDate = new Date(election.end_date)

    if (isAfter(startDate, now)) {
      return { status: 'upcoming', color: 'orange', text: 'Upcoming' }
    } else if (isBefore(endDate, now)) {
      return { status: 'completed', color: 'gray', text: 'Completed' }
    } else {
      return { status: 'active', color: 'green', text: 'Active' }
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
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Elections</h1>
        <p className="text-gray-600">
          Participate in secure, transparent elections powered by blockchain technology.
        </p>
      </div>

      {/* Filter buttons */}
      <div className="mb-6">
        <div className="flex space-x-2">
          {[
            { key: 'all', label: 'All Elections' },
            { key: 'active', label: 'Active' },
            { key: 'upcoming', label: 'Upcoming' },
            { key: 'completed', label: 'Completed' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key as typeof filter)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                filter === key
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Elections grid */}
      {filteredElections.length > 0 ? (
        <div className="grid gap-6">
          {filteredElections.map((election) => {
            const statusInfo = getElectionStatus(election)

            return (
              <div key={election.id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h2 className="text-xl font-semibold text-gray-900">
                        {election.title}
                      </h2>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          statusInfo.color === 'green'
                            ? 'bg-green-100 text-green-800'
                            : statusInfo.color === 'orange'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {statusInfo.text}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-4">{election.description}</p>
                  </div>

                  {hasVoted(election.id) && (
                    <div className="flex items-center text-green-600 ml-4">
                      <CheckCircle className="h-5 w-5 mr-1" />
                      <span className="text-sm font-medium">Voted</span>
                    </div>
                  )}
                </div>

                {/* Election details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="flex items-center text-gray-600">
                    <Calendar className="h-5 w-5 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Start Date</p>
                      <p className="text-sm">{format(new Date(election.start_date), 'PPp')}</p>
                    </div>
                  </div>

                  <div className="flex items-center text-gray-600">
                    <Clock className="h-5 w-5 mr-2" />
                    <div>
                      <p className="text-sm font-medium">End Date</p>
                      <p className="text-sm">{format(new Date(election.end_date), 'PPp')}</p>
                    </div>
                  </div>

                  <div className="flex items-center text-gray-600">
                    <Users className="h-5 w-5 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Participation</p>
                      <p className="text-sm">{election.total_votes} votes cast</p>
                    </div>
                  </div>
                </div>

                {/* Candidates preview */}
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">
                    Candidates ({election.candidates.length})
                  </h3>
                  <div className="flex space-x-4 overflow-x-auto">
                    {election.candidates.slice(0, 4).map((candidate) => (
                      <div key={candidate.id} className="flex-shrink-0 text-center">
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mb-2">
                          <Users className="h-6 w-6 text-gray-600" />
                        </div>
                        <p className="text-xs text-gray-600 max-w-20 truncate">
                          {candidate.name}
                        </p>
                      </div>
                    ))}
                    {election.candidates.length > 4 && (
                      <div className="flex-shrink-0 text-center">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-2">
                          <span className="text-xs text-gray-600">
                            +{election.candidates.length - 4}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-between items-center">
                  <Link
                    to={`/results/${election.id}`}
                    className="text-blue-600 hover:text-blue-500 font-medium text-sm"
                  >
                    View Results
                  </Link>

                  <div className="space-x-3">
                    {statusInfo.status === 'active' && !hasVoted(election.id) && (
                      <Link
                        to={`/vote/${election.id}`}
                        className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors font-medium text-sm inline-flex items-center"
                      >
                        <Vote className="h-4 w-4 mr-2" />
                        Vote Now
                      </Link>
                    )}

                    {statusInfo.status === 'active' && hasVoted(election.id) && (
                      <div className="flex items-center text-green-600">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        <span className="text-sm font-medium">Vote Cast</span>
                      </div>
                    )}

                    {statusInfo.status === 'upcoming' && (
                      <div className="flex items-center text-orange-600">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        <span className="text-sm font-medium">Not Started</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <Vote className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No {filter !== 'all' ? filter : ''} elections found
          </h3>
          <p className="text-gray-600">
            {filter === 'all'
              ? 'There are no elections available at the moment.'
              : `There are no ${filter} elections available.`}
          </p>
        </div>
      )}
    </div>
  )
}

export default Elections