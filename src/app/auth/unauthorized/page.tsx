export default function UnauthorizedPage() {
  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-md text-center">
        <h1 className="text-2xl font-bold text-red-500 mb-2">
          Access Denied
        </h1>
        <p className="text-gray-600">
          Only admins can access the dashboard.
        </p>
      </div>
    </div>
  );
}
