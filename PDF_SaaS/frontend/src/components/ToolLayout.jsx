export default function ToolLayout({ title, description, children }) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{title}</h1>
        <p className="text-gray-600">{description}</p>
      </div>
      <div className="bg-white rounded-lg shadow-lg p-8">
        {children}
      </div>
    </div>
  );
}
