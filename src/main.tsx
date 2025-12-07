import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from './components/ui/provider.tsx'
import { ColorModeProvider } from "./components/ui/color-mode.tsx";
import { Toaster} from "@/components/ui/toaster"
import { ConfigProvider } from './context/ConfigContext.tsx'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider>
      <ColorModeProvider>
        <ConfigProvider>
          <Toaster />
          <App />
        </ConfigProvider>
      </ColorModeProvider>
    </Provider >
  </StrictMode >,
)