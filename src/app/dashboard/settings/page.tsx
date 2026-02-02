export default function SettingsPage() {
    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Settings</h1>
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h2 className="text-lg font-medium mb-2">Commission Rate</h2>
                <p className="text-gray-600">Default: 30%</p>

                <h2 className="text-lg font-medium mb-2 mt-6">SMS Templates</h2>
                <p className="text-gray-600">Templates are currently hardcoded in the codebase.</p>
            </div>
        </div>
    );
}
