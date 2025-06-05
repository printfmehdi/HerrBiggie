export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-neutral-900">
      <form className="bg-white dark:bg-neutral-800 p-8 rounded-2xl shadow-xl space-y-4 w-80">
        <h2 className="text-xl font-semibold text-center text-neutral-800 dark:text-neutral-100">Kitchen Login</h2>
        <input type="email" placeholder="Email" className="w-full p-2 rounded border" aria-label="email" />
        <input type="password" placeholder="Password" className="w-full p-2 rounded border" aria-label="password" />
        <button type="submit" className="w-full bg-primary text-white py-2 rounded">Login</button>
      </form>
    </div>
  );
}
