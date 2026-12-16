
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './Components/Sidebar'
import Header from './Components/Header'
import Dashboard from './Pages/Dashboard'
import Chat from './Pages/Chats'

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen">
        <Sidebar />

        <main className="flex-1 min-w-0">
          <Header />

          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/chat/:documentId" element={<Chat />} />
            <Route path="/chat/:documentId" element={<Chat />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
