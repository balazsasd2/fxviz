import { PlotDataProvider } from './math/PlotDataContext'
import { AppShell } from './components/layout/AppShell'
import { Configurator } from './components/configurator/Configurator'
import { Viewport } from './components/viewport/Viewport'
import './store/themeStore'
import './styles/theme.css'

export default function App() {
  return (
    <PlotDataProvider>
      <AppShell sidebar={<Configurator />} viewport={<Viewport />} />
    </PlotDataProvider>
  )
}
