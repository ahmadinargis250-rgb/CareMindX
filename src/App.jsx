import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import FloatingAssistant from './components/FloatingAssistant.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import About from './pages/About.jsx'
import Services from './pages/Services.jsx'
import AssistantChat from './pages/AssistantChat.jsx'
import PsychologistsPage from './pages/Psychologists.jsx'
import PsychologistRegister from './pages/PsychologistRegister.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login.jsx'
import AppointmentBooking from './pages/AppointmentBooking.jsx'
import BookingConfirmation from './pages/BookingConfirmation.jsx'
import Consultation from './pages/Consultation.jsx'
import Resources from './pages/Resources.jsx'
import Blog from './pages/Blog.jsx'
import BlogArticle from './pages/BlogArticle.jsx'
import FAQ from './pages/FAQ.jsx'
import Pricing from './pages/Pricing.jsx'
import EmergencySupport from './pages/EmergencySupport.jsx'
import LegalPage from './pages/LegalPage.jsx'
import NotFound from './pages/NotFound.jsx'
import RoleDashboard from './pages/RoleDashboard.jsx'
import PatientDashboard from './pages/PatientDashboard.jsx'
import PatientOnboarding from './pages/PatientOnboarding.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import {
  Hero, Highlights, Services as HomeServices, Steps, AiSection, Psychologists, Privacy, Cta,
} from './components/Sections.jsx'

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      setTimeout(() => document.querySelector(hash)?.scrollIntoView(), 100)
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
  return null
}

function HomePage() {
  return (
    <main>
      <Hero />
      <Highlights />
      <HomeServices />
      <Steps />
      <AiSection />
      <Psychologists />
      <Privacy />
      <Cta />
    </main>
  )
}

export default function App() {
  const { pathname } = useLocation()
  const isAuthPage = ['/login', '/register', '/forgot-password', '/reset-password', '/verify-email'].includes(pathname)
  const isAssistantPage = pathname === '/ai-assistant'
  const isAdminPage = pathname.startsWith('/admin')

  return (
    <>
      <ScrollManager />
      {!isAuthPage && !isAssistantPage && !isAdminPage && <Navbar />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/ai-assistant" element={<AssistantChat />} />
        <Route path="/psychologists" element={<PsychologistsPage />} />
        <Route path="/psychologists/:slug" element={<PsychologistsPage />} />
        <Route path="/psychologist/register" element={<PsychologistRegister />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/book-appointment" element={<ProtectedRoute allowedRoles={['patient']}><AppointmentBooking /></ProtectedRoute>} />
        <Route path="/booking-confirmation" element={<ProtectedRoute allowedRoles={['patient']}><BookingConfirmation /></ProtectedRoute>} />
        <Route path="/consultation" element={<ProtectedRoute allowedRoles={['patient', 'psychologist']}><Consultation /></ProtectedRoute>} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogArticle />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/emergency-support" element={<EmergencySupport />} />
        <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
        <Route path="/terms" element={<LegalPage type="terms" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Login />} />
        <Route path="/forgot-password" element={<Login />} />
        <Route path="/reset-password" element={<Login />} />
        <Route path="/verify-email" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['patient']}><PatientDashboard /></ProtectedRoute>} />
        <Route path="/patient/onboarding" element={<ProtectedRoute allowedRoles={['patient']}><PatientOnboarding /></ProtectedRoute>} />
        <Route path="/psychologist/dashboard" element={<ProtectedRoute allowedRoles={['psychologist']}><RoleDashboard /></ProtectedRoute>} />
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {!isAuthPage && !isAssistantPage && !isAdminPage && <SiteFooter />}
      {isAuthPage && <div className="fixed right-4 top-4 z-[60]"><ThemeToggle /></div>}
      {!isAssistantPage && !isAdminPage && <FloatingAssistant />}
    </>
  )
}