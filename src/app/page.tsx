export default async function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full text-center">
        <h1 className="text-5xl font-bold text-gray-800 mb-6">
          学習・運動継続支援アプリ
        </h1>
        <p className="text-xl text-gray-600 mb-8 leading-relaxed">
          あなたの学習や運動の継続をサポートし、<br />
          コミュニティと一緒にモチベーションを高めるアプリケーションです
        </p>
        
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl mb-4">📚</div>
            <h3 className="text-lg font-semibold mb-2">学習記録</h3>
            <p className="text-gray-600">毎日の学習成果を記録し、進捗を可視化</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl mb-4">💪</div>
            <h3 className="text-lg font-semibold mb-2">運動管理</h3>
            <p className="text-gray-600">継続的な運動習慣をサポート</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl mb-4">🌟</div>
            <h3 className="text-lg font-semibold mb-2">コミュニティ</h3>
            <p className="text-gray-600">同じ目標を持つ仲間と励まし合い</p>
          </div>
        </div>
        
        <div className="space-x-4">
          <a 
            href="/login" 
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors inline-block"
          >
            ログイン
          </a>
          <a 
            href="/dashboard" 
            className="bg-gray-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors inline-block"
          >
            ダッシュボードを見る
          </a>
        </div>
        
        <p className="text-sm text-gray-500 mt-8">
          ※ 現在開発中のため、一部機能が制限されています
        </p>
      </div>
    </div>
  )
}
