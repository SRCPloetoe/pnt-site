import { lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import RootLayout from './components/layout/RootLayout.jsx'
import ExternalRedirect from './components/ExternalRedirect.jsx'
import { DISCORD } from './constants'

import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Impact from './pages/Impact.jsx'
import Curriculum from './pages/Curriculum.jsx'
import Leadership from './pages/Leadership.jsx'
import Contribute from './pages/Contribute.jsx'
import Volunteer from './pages/Volunteer.jsx'
import Terms from './pages/Terms.jsx'
import Policies from './pages/Policies.jsx'
import NotFound from './pages/NotFound.jsx'

/**
 * Lazy-loaded because these three are the only pages that pull in Leaflet or
 * Recharts. Bundling them eagerly pushed the initial download past 870 kB for
 * every visitor, including the majority who only ever see Home and About.
 * RootLayout's <Suspense> covers the load.
 */
const Programs = lazy(() => import('./pages/Programs.jsx'))
const ProjectGroups = lazy(() => import('./pages/ProjectGroups.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))

/**
 * NOTE FOR DEPLOYMENT (out of scope until the deploy phase): BrowserRouter
 * needs a 404.html fallback on GitHub Pages, otherwise deep links like
 * /curriculum will 404 on refresh. The usual fix is copying dist/index.html to
 * dist/404.html as a build step.
 */
export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="impact" element={<Impact />} />
        <Route path="programs" element={<Programs />} />
        <Route path="curriculum" element={<Curriculum />} />
        <Route path="leadership" element={<Leadership />} />
        <Route path="project-groups" element={<ProjectGroups />} />
        <Route path="contribute" element={<Contribute />} />
        <Route path="volunteer" element={<Volunteer />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="terms" element={<Terms />} />
        <Route path="policies" element={<Policies />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* projectnextech.org/discord is advertised on the Volunteer page. */}
      <Route path="discord" element={<ExternalRedirect to={DISCORD.invite} />} />
    </Routes>
  )
}
