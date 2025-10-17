import { useAuth } from '../../hooks/useAuth';

export default function Settings() {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Settings</h1>

      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Account Information</h2>
          <div className="space-y-3">
            <div>
              <label className="text-sm text-gray-600">Email</label>
              <p className="font-medium">{user?.email}</p>
            </div>
            <div>
              <label className="text-sm text-gray-600">Account Tier</label>
              <p className="font-medium capitalize">{user?.tier}</p>
            </div>
            <div>
              <label className="text-sm text-gray-600">Account Status</label>
              <p className="font-medium">{user?.is_verified ? 'Verified' : 'Not Verified'}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Usage Limits (Free Tier)</h2>
          <ul className="space-y-2 text-gray-700">
            <li>• 10 operations per hour</li>
            <li>• Maximum file size: 10 MB</li>
            <li>• Files auto-deleted after 10 minutes</li>
          </ul>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Privacy & Data</h2>
          <p className="text-gray-700">
            All uploaded files are automatically deleted after 10 minutes or after processing.
            We do not store your files permanently. Usage statistics are kept for analytics purposes only.
          </p>
        </div>
      </div>
    </div>
  );
}
