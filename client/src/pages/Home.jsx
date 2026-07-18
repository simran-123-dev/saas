import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const Home = () => {
  const { user } = useAuth()

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center">
      <h1 className="text-5xl font-bold mb-6">
        Welcome to{' '}
        <span className="bg-gradient-to-r from-primary-500 to-primary-700 bg-clip-text text-transparent">
          SaaS Platform
        </span>
      </h1>
      <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl">
        The ultimate solution for your business needs. Scale your operations with our powerful features.
      </p>
      <div className="flex gap-4">
        {user ? (
          <Link
            to="/dashboard"
            className="bg-primary-600 text-white px-8 py-3 rounded-lg hover:bg-primary-700 transition"
          >
            Go to Dashboard
          </Link>
        ) : (
          <>
            <Link
              to="/register"
              className="bg-primary-600 text-white px-8 py-3 rounded-lg hover:bg-primary-700 transition"
            >
              Get Started
            </Link>
            <Link
              to="/plans"
              className="border-2 border-primary-600 text-primary-600 px-8 py-3 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 transition"
            >
              View Plans
            </Link>
          </>
        )}
      </div>
    </div>
  )
}

export default Home
