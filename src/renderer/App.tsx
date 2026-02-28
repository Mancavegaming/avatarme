import { Routes, Route, Navigate, useSearchParams } from 'react-router-dom'
import Layout from './components/Layout'
import HomeScreen from './screens/HomeScreen'
import GenerateScreen from './screens/GenerateScreen'
import AnimateScreen from './screens/AnimateScreen'
import SettingsScreen from './screens/SettingsScreen'
import OBSOutput from './screens/OBSOutput'

export default function App(): React.JSX.Element {
  const [searchParams] = useSearchParams()
  const isOBS = searchParams.get('obs') === 'true'

  if (isOBS) {
    return <OBSOutput />
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/generate" element={<GenerateScreen />} />
        <Route path="/animate" element={<AnimateScreen />} />
        <Route path="/settings" element={<SettingsScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
