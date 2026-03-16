import { BrowserRouter, Routes, Route } from "react-router-dom"
import Layout from "./components/Layout"
import { ToastProvider } from "./contexts/ToastContext"
import ToastContainer from "./components/ToastContainer"
import Dashboard from "./pages/Dashboard"
import SppList from "./pages/SppList"
import SppForm from "./pages/SppForm"
import SppDetail from "./pages/SppDetail"
import Laporan from "./pages/Laporan"

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <ToastContainer />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/spp" element={<SppList />} />
            <Route path="/spp/new" element={<SppForm />} />
            <Route path="/spp/:id" element={<SppDetail />} />
            <Route path="/spp/:id/edit" element={<SppForm />} />
            <Route path="/laporan" element={<Laporan />} />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  )
}
