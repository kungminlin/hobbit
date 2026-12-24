import { useState } from 'react'
import { useAuth } from './auth'
import { Grid, Login, Onboarding, Loading, Habit, Friends, Calendar } from './screens'
import type { HydratedHabit } from './domain'
import PWABadge from './PWABadge.tsx'
import { type Tab, Toolbar } from './navigation'
import { match } from 'ts-pattern'
import { HabitEditor } from "./components/HabitEditor/HabitEditor.tsx"
import { Settings } from './screens/Settings'

function App() {
  const { user, profile, loading, refreshProfile } = useAuth()

  const [activeHabit, setActiveHabit] = useState<HydratedHabit | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>("grid")

  const [editorOpen, setEditorOpen] = useState(false)

  if (loading) return <Loading />

  if (!user) return <Login />

  if (!profile?.username) return <Onboarding onComplete={refreshProfile} />

  if (activeHabit) return <Habit habit={activeHabit} onBack={() => setActiveHabit(null)} />

  return (
    <div className="min-h-dvh h-full flex flex-col overflow-y-auto">
      {match(activeTab)
        .with("grid", () => <Grid onHabitSelected={setActiveHabit} />)
        .with("week", () => <></>)
        .with("calendar", () => <Calendar />)
        .with("friends", () => <Friends />)
        .with("settings", () => <Settings />)
        .exhaustive()}
      <Toolbar active={activeTab} onChange={setActiveTab} onAddHabit={() => setEditorOpen(true)} />
      <HabitEditor editing={null} open={editorOpen} onOpenChange={setEditorOpen} onCreated={() => { }} />
      <PWABadge />
    </div>
  )
}

export default App
