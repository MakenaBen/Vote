import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import type { Election, Candidate } from '../types'
import { useAuth } from '../contexts/AuthContext'
import api from '../services/api'
import { Vote as VoteIcon, Clock, Users, Shield, CheckCircle, AlertTriangle } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'

const Vote = () => {
  const { electionId } = useParams<{ electionId: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [election, setElection] = useState<Election | null>(null)
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [hasVoted, setHasVoted] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchElectionData()
  }, [electionId, user])

  const fetchElectionData = async () => {
    try {
      const [electionResponse, votesResponse] = await Promise.all([
        api.get(`/elections/${electionId}/`),
        api.get('/votes/my-votes/'),
      ])

      setElection(electionResponse.data)

      // Check if user has already voted in this election
      const userVotes = votesResponse.data
      const hasVotedInElection = userVotes.some((vote: any) => vote.election === Number.parseInt(electionId!))
      setHasVoted(hasVotedInElection)

      if (hasVotedInElection) {
        toast.success('You have already voted in this election')
      }
    } catch (error) {
      console.error('Error fetching election data:', error)
      toast.error('Failed to load election data')
      navigate('/elections')
    } finally {
      setLoading(false)
    }
  }

  const handleCandidateSelect = (candidateId: number) => {
    if (!hasVoted) {
      setSelectedCandidate(candidateId)
    }
  }

  const handleSubmitVote = () => {
    if (!selectedCandidate) {
      toast.error('Please select a candidate')
      return
    }
    setShowConfirmation(true)
  }

  const confirmVote = async () => {
    if (!selectedCandidate) return

    setSubmitting(true)
    try {
      await api.post('/votes/', {
        election_id: Number.parseInt(electionId!),
        candidate_id: selectedCandidate,
      })

      toast.success('Your vote has been cast successfully!')
      navigate('/dashboard')
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to cast vote'
      toast.error(message)
    } finally {
      setSubmitting(false)
      setShowConfirmation(false)
    }
  }

  const isElectionActive = () => {
    if (!election) return false
    const now = new Date()
    return new Date(election.start_date) <= now && new Date(election.end_date) >= now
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
        <p className="text-gray-600">The election you're looking for doesn't exist.</p>
      </div>
    )
  }

  if (!isElectionActive()) {
    return (
      <div className="text-center py-12">
        <Clock className="h-16 w-16 text-orange-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Election not active</h3>
        <p className="text-gray-600">
          This election is not currently accepting votes.
        </p>
      </div>
    )
  }

  if (hasVoted) {
    return (
      <div className="text-center py-12">
        <CheckCircle className="h-16 w-16 text-green-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Vote already cast</h3>
        <p className="text-gray-600 mb-6">
          You have already voted in this election. Thank you for participating!
        </p>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
        >
          Return to Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Election header */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{election.title}</h1>
            <p className="text-gray-600">{election.description}</p>
          </div>
          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
            Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="flex items-center text-gray-600">
            <Clock className="h-5 w-5 mr-2" />
            <div>
              <p className="text-sm font-medium">Ends</p>
              <p className="text-sm">{format(new Date(election.end_date), 'PPp')}</p>
            </div>
          </div>

          <div className="flex items-center text-gray-600">
            <Users className="h-5 w-5 mr-2" />
            <div>
              <p className="text-sm font-medium">Total Votes</p>
              <p className="text-sm">{election.total_votes} cast</p>
            </div>
          </div>

          <div className="flex items-center text-gray-600">
            <Shield className="h-5 w-5 mr-2" />
            <div>
              <p className="text-sm font-medium">Security</p>
              <p className="text-sm">Blockchain verified</p>
            </div>
          </div>
        </div>
      </div>

      {/* Voting section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Select your candidate
        </h2>

        <div className="space-y-4 mb-8">
          {election.candidates.map((candidate: Candidate) => (
            <div
              key={candidate.id}
              onClick={() => handleCandidateSelect(candidate.id)}
              className={`p-6 border-2 rounded-lg cursor-pointer transition-all ${
                selectedCandidate === candidate.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                    <Users className="h-8 w-8 text-gray-600" />
                  </div>
                </div>

                <div className="ml-4 flex-1">
                  <div className="flex items-center">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {candidate.name}
                    </h3>
                    {candidate.party && (
                      <span className="ml-3 bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm">
                        {candidate.party}
                      </span>
                    )}
                  </div>
                  {candidate.description && (
                    <p className="text-gray-600 mt-2">{candidate.description}</p>
                  )}
                </div>

                <div className="flex-shrink-0 ml-4">
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedCandidate === candidate.id
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300'
                    }`}
                  >
                    {selectedCandidate === candidate.id && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Vote button */}
        <div className="flex justify-between items-center">
          <button
            onClick={() => navigate('/elections')}
            className="text-gray-600 hover:text-gray-500 font-medium"
          >
            ← Back to Elections
          </button>

          <button
            onClick={handleSubmitVote}
            disabled={!selectedCandidate}
            className="bg-blue-600 text-white px-8 py-3 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center"
          >
            <VoteIcon className="h-5 w-5 mr-2" />
            Cast Vote
          </button>
        </div>
      </div>

      {/* Confirmation modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="text-center mb-6">
              <Shield className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Confirm Your Vote
              </h3>
              <p className="text-gray-600">
                You are about to vote for:{' '}
                <span className="font-medium">
                  {election.candidates.find(c => c.id === selectedCandidate)?.name}
                </span>
              </p>
              <p className="text-sm text-gray-500 mt-2">
                This action cannot be undone. Your vote will be recorded on the blockchain.
              </p>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setShowConfirmation(false)}
                disabled={submitting}
                className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmVote}
                disabled={submitting}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Confirm Vote'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Vote