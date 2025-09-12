import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Vote, Shield, Users, CheckCircle } from 'lucide-react'

const Home = () => {
  const { user } = useAuth()

  return (
    <div className="max-w-7xl mx-auto">
      {/* Hero section */}
      <div className="text-center py-16">
        <div className="flex justify-center mb-6">
          <Vote className="h-16 w-16 text-blue-600" />
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
          Secure <span className="text-blue-600">Digital Voting</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Experience transparent, secure, and verifiable elections powered by blockchain technology.
          Your vote matters, and we ensure it's counted accurately.
        </p>

        {user ? (
          <div className="space-x-4">
            <Link
              to="/dashboard"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors inline-block"
            >
              Go to Dashboard
            </Link>
            <Link
              to="/elections"
              className="border border-blue-600 text-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-50 transition-colors inline-block"
            >
              View Elections
            </Link>
          </div>
        ) : (
          <div className="space-x-4">
            <Link
              to="/register"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors inline-block"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="border border-blue-600 text-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-50 transition-colors inline-block"
            >
              Login
            </Link>
          </div>
        )}
      </div>

      {/* Features section */}
      <div className="grid md:grid-cols-3 gap-8 py-16">
        <div className="text-center p-6">
          <div className="flex justify-center mb-4">
            <Shield className="h-12 w-12 text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Blockchain Security</h3>
          <p className="text-gray-600">
            Every vote is secured and verified using blockchain technology,
            ensuring tamper-proof election results.
          </p>
        </div>

        <div className="text-center p-6">
          <div className="flex justify-center mb-4">
            <Users className="h-12 w-12 text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Transparent Process</h3>
          <p className="text-gray-600">
            Open and transparent voting process where every vote can be
            independently verified while maintaining voter privacy.
          </p>
        </div>

        <div className="text-center p-6">
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-12 w-12 text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Instant Results</h3>
          <p className="text-gray-600">
            Real-time vote counting with instant results publication.
            No waiting, no delays, just accurate and immediate outcomes.
          </p>
        </div>
      </div>

      {/* CTA section */}
      <div className="bg-blue-50 rounded-lg p-8 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Ready to Experience Secure Voting?
        </h2>
        <p className="text-gray-600 mb-6">
          Join thousands of voters who trust our secure platform for democratic participation.
        </p>
        {!user && (
          <Link
            to="/register"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-block"
          >
            Create Your Account
          </Link>
        )}
      </div>
    </div>
  )
}

export default Home