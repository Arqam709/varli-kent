import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { SiteSettingsProvider } from './contexts/SiteSettingsContext'
import { ThemeProvider } from './contexts/ThemeContext'
import PublicLayout from './components/PublicLayout'
import ProtectedRoute from './components/ProtectedRoute'
import ScrollToTop from './components/ScrollToTop'
import PrivacyBanner from './components/PrivacyBanner'
import ErrorBoundary from './components/ErrorBoundary'
import HomePage from './pages/HomePage'
import { prepareEditorLanguages } from './lib/visitorLanguage.js'

// Keep the homepage ready, and load maps and account tools only on their routes.
const PropertiesPage = lazy(() => import('./pages/PropertiesPage'))
const PropertyDetailsPage = lazy(() => import('./pages/PropertyDetailsPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const TeamPage = lazy(() => import('./pages/TeamPage'))
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const LoginPage = lazy(() => import('./pages/LoginRoute'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const FavouritesPage = lazy(() => import('./pages/FavouritesPage'))

// Lazy elements are mounted only after ProtectedRoute accepts the role.
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const AdminProperties = lazy(() => import('./pages/AdminProperties'))
const AdminMessages = lazy(() => import('./pages/AdminMessages'))
const AdminUserChats = lazy(() => import('./pages/AdminUserChats'))
const AdminUsers = lazy(() => import('./pages/AdminUsers'))
const AdminReviews = lazy(() => import('./pages/AdminReviews'))
const AdminAbout = lazy(() => import('./pages/AdminAbout'))
const AdminProjects = lazy(() => import('./pages/AdminProjects'))
const AdminTeam = lazy(() => import('./pages/AdminTeam'))
const AdminPartners = lazy(() => import('./pages/AdminPartners'))
const AdminShowroom = lazy(() => import('./pages/AdminShowroom'))
const AdminSiteSettings = lazy(() => import('./pages/AdminSiteSettings'))
const AdminLeadRouting = lazy(() => import('./pages/AdminLeadRouting'))
const AdminActivity = lazy(() => import('./pages/AdminActivity'))
const AdminStudioPalette = lazy(() => import('./pages/AdminStudioPalette'))
const AdminPageContent = lazy(async () => {
  const [editor] = await Promise.all([import('./pages/AdminPageContent'), prepareEditorLanguages()])
  return editor
})

const AgentDashboard = lazy(() => import('./pages/AgentDashboard'))
const AgentProperties = lazy(() => import('./pages/AgentProperties'))
const AgentMessages = lazy(() => import('./pages/AgentMessages'))
const AgentProfile = lazy(() => import('./pages/AgentProfile'))

const ArchitecturePage = lazy(() => import('./pages/ArchitecturePage'))
const ConstructionPage = lazy(() => import('./pages/ConstructionPage'))
const RenewalPage = lazy(() => import('./pages/RenewalPage'))
const RenovationPage = lazy(() => import('./pages/RenovationPage'))
const InteriorDesignPage = lazy(() => import('./pages/InteriorDesignPage'))

const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#1E1E1C]">
    <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#4b6741] border-t-transparent" />
  </div>
)

const App = ({ ready }) => (
  <BrowserRouter>
    <ThemeProvider>
    <SiteSettingsProvider>
      <ScrollToTop />
      <ToastContainer position="top-right" theme="dark" />
      {ready && <PrivacyBanner />}
      <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <Routes>
          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/properties" element={<PublicLayout><PropertiesPage /></PublicLayout>} />
          <Route path="/properties/:id" element={<PublicLayout><PropertyDetailsPage /></PublicLayout>} />
          <Route path="/buy" element={<Navigate to="/properties?listingType=Sale" replace />} />
          <Route path="/sale" element={<Navigate to="/properties?listingType=Sale" replace />} />
          <Route path="/rent" element={<Navigate to="/properties?listingType=Rent" replace />} />
          <Route path="/team" element={<PublicLayout><TeamPage /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
          <Route path="/privacy" element={<PublicLayout><PrivacyPolicyPage /></PublicLayout>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/architecture" element={<PublicLayout dark><ArchitecturePage /></PublicLayout>} />
          <Route path="/construction" element={<PublicLayout dark><ConstructionPage /></PublicLayout>} />
          <Route path="/kentsel-donusum-kat-karsiligi" element={<PublicLayout dark><RenewalPage /></PublicLayout>} />
          <Route path="/renovation" element={<PublicLayout dark><RenovationPage /></PublicLayout>} />
          <Route path="/interior-design" element={<PublicLayout dark><InteriorDesignPage /></PublicLayout>} />
          <Route path="/favourites" element={<ProtectedRoute><PublicLayout><FavouritesPage /></PublicLayout></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/admin/dashboard" element={<ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/properties" element={<ProtectedRoute requiredRole="admin"><AdminProperties /></ProtectedRoute>} />
          <Route path="/admin/messages" element={<ProtectedRoute requiredRole="admin"><AdminMessages /></ProtectedRoute>} />
          <Route path="/admin/user-chats" element={<ProtectedRoute requiredRole="admin"><AdminUserChats /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute requiredRole="owner"><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/lead-routing" element={<ProtectedRoute requiredRole="owner"><AdminLeadRouting /></ProtectedRoute>} />
          <Route path="/admin/reviews" element={<ProtectedRoute requiredRole="admin"><AdminReviews /></ProtectedRoute>} />
          <Route path="/admin/about" element={<ProtectedRoute requiredRole="admin"><AdminAbout /></ProtectedRoute>} />
          <Route path="/admin/page-content" element={<ProtectedRoute requiredRole="admin"><AdminPageContent /></ProtectedRoute>} />
          <Route path="/admin/projects" element={<ProtectedRoute requiredRole="admin"><AdminProjects /></ProtectedRoute>} />
          <Route path="/admin/team" element={<ProtectedRoute requiredRole="admin"><AdminTeam /></ProtectedRoute>} />
          <Route path="/admin/partners" element={<ProtectedRoute requiredRole="admin"><AdminPartners /></ProtectedRoute>} />
          <Route path="/admin/showroom" element={<ProtectedRoute requiredRole="admin"><AdminShowroom /></ProtectedRoute>} />
          <Route path="/admin/settings" element={<ProtectedRoute requiredRole="owner"><AdminSiteSettings /></ProtectedRoute>} />
          <Route path="/admin/activity" element={<ProtectedRoute requiredRole="owner"><AdminActivity /></ProtectedRoute>} />
          <Route path="/admin/studio-palette" element={<ProtectedRoute requiredRole="admin"><AdminStudioPalette /></ProtectedRoute>} />
          {/*
            Agent Portal — strictly role === 'agent'. Admins and owners are
            refused here just as agents are refused /admin/*; the two portals
            never overlap. Kept as flat sibling routes to match the admin
            section above.
          */}
          <Route path="/agent" element={<Navigate to="/agent/dashboard" replace />} />
          <Route path="/agent/dashboard" element={<ProtectedRoute requiredRole="agent"><AgentDashboard /></ProtectedRoute>} />
          <Route path="/agent/properties" element={<ProtectedRoute requiredRole="agent"><AgentProperties /></ProtectedRoute>} />
          {/*
            Human customer↔agent enquiries. Both routes render the same page:
            on desktop the list and the open thread sit side by side, and below
            `lg` the id decides which of the two is shown. Guarded as agent-only
            — these are private participant conversations, so they are NOT
            under /admin/* and admins/owners cannot reach them here or on the
            API.
          */}
          <Route path="/agent/messages" element={<ProtectedRoute requiredRole="agent"><AgentMessages /></ProtectedRoute>} />
          <Route path="/agent/messages/:id" element={<ProtectedRoute requiredRole="agent"><AgentMessages /></ProtectedRoute>} />
          <Route path="/agent/profile" element={<ProtectedRoute requiredRole="agent"><AgentProfile /></ProtectedRoute>} />
          <Route path="*" element={<PublicLayout dark><NotFoundPage /></PublicLayout>} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </SiteSettingsProvider>
    </ThemeProvider>
  </BrowserRouter>
)

export default App
