import { Routes, Route } from "react-router-dom"
import Navbar from "./components/Navbar"
import Footer from "./components/Footer"
import ScrollToTop from "./components/ScrollToTop"
import HomePage from "./pages/HomePage"
import CategoryPage from "./pages/CategoryPage"
import ProductPage from "./pages/ProductPage"

const App = () => {
  return (
    <div className="bg-white min-h-screen flex flex-col">
      <ScrollToTop />
      <Navbar />
      {/* Navbar = banda superior (32px) + barra principal (56px) = 88px */}
      <div className="flex-1 pt-[88px]">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/categoria/:slug" element={<CategoryPage />} />
          <Route path="/producto/:documentId" element={<ProductPage />} />
        </Routes>
      </div>
      <Footer />
    </div>
  )
}

export default App
