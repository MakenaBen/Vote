import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { type Election } from '../types/index' //type Candidate
import api from '../services/api'
import {
  Users,
  Calendar,
  Shield,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertTriangle
} from 'lucide-react'
import { format } from 'date-fns'

const Results = () => {
  const { electionId } = useParams<{ electionId: string }>()
  const [election, setElection] = useState<Election | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchElectionResults()
  }, [electionId])

  const fetchElectionResults = async () => {
    try {
      const response = await api.get(`/elections/${electionId}/results/`)
      setElection(response.data)
    } catch (error) {
      console.error('Error fetching election results:', error)
    } finally {
      setLoading(false)
    }
  }

  const getElectionStatus = () => {
    if (!election) return { status: 'unknown', text: 'Unknown', color: 'gray' }

    const now = new Date()
    const startDate = new Date(election.start_date)
    const endDate = new Date(election.end_date)

    if (now < startDate) {
      return { status: 'upcoming', text: 'Upcoming', color: 'orange' }
    } else if (now > endDate) {
      return { status: 'completed', text: 'Completed', color: 'gray' }
    } else {
      return { status: 'active', text: 'Active', color: 'green' }
    }
  }

  const calculatePercentage = (votes: number, total: number) => {
    if (total === 0) return 0
    return Math.round((votes / total) * 100)
  }

  const getWinner = () => {
    if (!election || election.candidates.length === 0) return null
    return election.candidates.reduce((prev, current) =>
      (prev.vote_count > current.vote_count) ? prev : current
    )
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!election) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="h-16 w-16 text-red-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Election not found</h3>
        <p className="text-gray-600">The election results you're looking for don't exist.</p>
      </div>
    )
  }

  const statusInfo = getElectionStatus()
  const winner = getWinner()
  const sortedCandidates = [...election.candidates].sort((a, b) => b.vote_count - a.vote_count)

  return (
    <div className="max-w-6xl mx-auto">
      {/* Election header */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{election.title}</h1>
            <p className="text-gray-600">{election.description}</p>
          </div>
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

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Total Votes</p>
              <p className="text-2xl font-semibold text-gray-900">{election.total_votes}</p>
            </div>
          </div>

          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Candidates</p>
              <p className="text-2xl font-semibold text-gray-900">{election.candidates.length}</p>
            </div>
          </div>

          <div className="flex items-center">
            <Calendar className="h-8 w-8 text-purple-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">
                {statusInfo.status === 'completed' ? 'Ended' : 'Ends'}
              </p>
              <p className="text-sm text-gray-900">
                {format(new Date(election.end_date), 'MMM d, yyyy')}
              </p>
            </div>
          </div>

          <div className="flex items-center">
            <Shield className="h-8 w-8 text-orange-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Verification</p>
              <p className="text-sm text-gray-900">
                {election.blockchain_hash ? 'Verified' : 'Pending'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Winner announcement */}
      {statusInfo.status === 'completed' && winner && election.total_votes > 0 && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6 mb-8">
          <div className="flex items-center mb-4">
            <CheckCircle className="h-8 w-8 text-green-600 mr-3" />
            <h2 className="text-xl font-semibold text-gray-900">Election Winner</h2>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{winner.name}</h3>
              {winner.party && (
                <p className="text-gray-600">{winner.party}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-green-600">
                {calculatePercentage(winner.vote_count, election.total_votes)}%
              </p>
              <p className="text-gray-600">{winner.vote_count} votes</p>
            </div>
          </div>
        </div>
      )}

      {/* Live results notice */}
      {statusInfo.status === 'active' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <div className="flex items-center">
            <Clock className="h-5 w-5 text-blue-600 mr-2" />
            <p className="text-blue-800 font-medium">
              Live Results - This election is still active and results are updating in real-time.
            </p>
          </div>
        </div>
      )}

      {/* Results */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Detailed Results</h2>

        {election.total_votes === 0 ? (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No votes have been cast yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedCandidates.map((candidate, index) => {
              const percentage = calculatePercentage(candidate.vote_count, election.total_votes)
              const isWinner = statusInfo.status === 'completed' && index === 0

              return (
                <div
                  key={candidate.id}
                  className={`p-4 rounded-lg border ${
                    isWinner ? 'border-green-300 bg-green-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      {isWinner && (
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                      )}
                      <div>
                        <h3 className="font-semibold text-gray-900">{candidate.name}</h3>
                        {candidate.party && (
                          <p className="text-sm text-gray-600">{candidate.party}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">{percentage}%</p>
                      <p className="text-sm text-gray-600">{candidate.vote_count} votes</p>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all duration-500 ${
                        isWinner ? 'bg-green-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Blockchain verification */}
      {election.blockchain_hash && (
        <div className="bg-white rounded-lg shadow-md p-6 mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Blockchain Verification</h2>
          <div className="flex items-start">
            <Shield className="h-6 w-6 text-green-600 mr-3 mt-1" />
            <div>
              <p className="text-gray-900 font-medium mb-2">
                This election has been verified on the blockchain
              </p>
              <p className="text-sm text-gray-600 mb-3">
                All votes have been cryptographically secured and can be independently verified.
              </p>
              <div className="bg-gray-50 p-3 rounded border">
                <p className="text-xs font-mono text-gray-700 break-all">
                  Hash: {election.blockchain_hash}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Results