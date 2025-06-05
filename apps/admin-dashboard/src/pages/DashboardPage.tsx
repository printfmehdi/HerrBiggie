export default function DashboardPage() {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Order Board</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-100 dark:bg-neutral-800 rounded-2xl p-4">Pending</div>
        <div className="bg-gray-100 dark:bg-neutral-800 rounded-2xl p-4">Preparing</div>
        <div className="bg-gray-100 dark:bg-neutral-800 rounded-2xl p-4">Ready</div>
        <div className="bg-gray-100 dark:bg-neutral-800 rounded-2xl p-4">Delivered</div>
      </div>
    </div>
  );
}
