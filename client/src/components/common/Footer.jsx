const Footer = () => {
  return (
    <footer className="bg-white dark:bg-dark-200 border-t border-gray-200 dark:border-dark-300 mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="text-center text-gray-600 dark:text-gray-400 text-sm">
          © {new Date().getFullYear()} SaaS Platform. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default Footer