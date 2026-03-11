import { ToastContainer } from 'react-toastify';
import FileUpload from './components/FileUpload';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">
                Rabbitt AI
              </h1>
              <p className="text-xs text-gray-500">Quick Response Tool</p>
            </div>
          </div>
          <span className="text-xs text-gray-400 hidden sm:block">
            Internal Sales Analytics
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            AI Sales Summary Generator
          </h2>
          <p className="text-gray-500 max-w-lg mx-auto text-sm leading-relaxed">
            Upload your sales dataset and receive an AI-generated executive summary
            delivered directly to your inbox.
          </p>
        </div>

        {/* Upload Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 md:p-10 max-w-xl mx-auto">
          <FileUpload />
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14 max-w-3xl mx-auto">
          <FeatureCard
            icon="📊"
            title="Smart Parsing"
            desc="Automatically extracts key metrics from your CSV or XLSX datasets."
          />
          <FeatureCard
            icon="🤖"
            title="AI Analysis"
            desc="LLM-powered executive summaries with trends, risks, and opportunities."
          />
          <FeatureCard
            icon="📧"
            title="Email Delivery"
            desc="Professional summary delivered directly to the specified inbox."
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 mt-16 py-6 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} Rabbitt AI · Internal Tool · All Rights Reserved
      </footer>

      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 text-center shadow-sm hover:shadow-md transition-shadow">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="text-sm font-semibold text-gray-800 mb-1">{title}</h3>
      <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
    </div>
  );
}

export default App;
