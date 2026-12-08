import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App'
import './styles/tokens.css'
import './styles/global.css'
import './styles/layout.css'
import './styles/three-surfaces.css'
import './styles/investigations.css'
import './styles/adaptive-workspace.css'
import './styles/shared-selection.css'
import './styles/flowfeel-lab.css'
import './styles/penetration.css'
import './styles/detach.css'
import './styles/confront.css'
import './styles/stretch.css'
import './styles/pin.css'
import './styles/resume.css'
import './styles/local-runtime.css'
import './styles/provider-bridge.css'
import './styles/task-scheduler.css'
import './styles/experiments.css'
import './styles/intent-extraction.css'
import './styles/minimal-retrieval.css'
import './styles/knowledge-atomizer.css'

const root = document.getElementById('root')
if (!root) throw new Error('No se encontró el elemento root')
createRoot(root).render(<StrictMode><App /></StrictMode>)

import './styles/reasoning-plan.css'

import './styles/semantic-message.css'

import './styles/response-assembly.css'
