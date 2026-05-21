function StatCard({ label, value, color = 'green' }) {
  const colorMap = {
    green: 'bg-green-50 text-green-800 border-green-200',
    dark: 'bg-gray-900 text-white border-gray-800',
    light: 'bg-white text-gray-900 border-green-200',
    muted: 'bg-gray-100 text-gray-700 border-gray-200',
  };

  return (
    <div className={`rounded-xl border p-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${colorMap[color] || colorMap.green}`}>
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
}

export default StatCard;
