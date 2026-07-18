import { useAuth } from '../hooks/useAuth'

const Admin = () => {
  const { user } = useAuth()

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-2">Total Users</h3>
          <p className="text-3xl font-bold text-primary-600">1,234</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">+12% this month</p>
        </div>
        
        <div className="card">
          <h3 className="text-lg font-semibold mb-2">Revenue</h3>
          <p className="text-3xl font-bold text-green-600">₹45,678</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">+18% this month</p>
        </div>
        
        <div className="card">
          <h3 className="text-lg font-semibold mb-2">Subscriptions</h3>
          <p className="text-3xl font-bold text-purple-600">456</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">+8% this month</p>
        </div>
      </div>

      <div className="card mt-6">
        <h3 className="text-lg font-semibold mb-4">Recent Users</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b dark:border-dark-300">
                <th className="text-left py-2 px-4">Name</th>
                <th className="text-left py-2 px-4">Email</th>
                <th className="text-left py-2 px-4">Plan</th>
                <th className="text-left py-2 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4].map((item) => (
                <tr key={item} className="border-b dark:border-dark-300">
                  <td className="py-2 px-4">User {item}</td>
                  <td className="py-2 px-4">user{item}@example.com</td>
                  <td className="py-2 px-4">Pro</td>
                  <td className="py-2 px-4">
                    <span className="inline-block px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 text-xs rounded-full">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Admin
