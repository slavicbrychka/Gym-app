import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { BottomNav } from './components/BottomNav'
import { HomePage } from './pages/Home'
import { WorkoutsPage } from './pages/Workouts'
import { SplitEditorPage } from './pages/Workouts/SplitEditor'
import { WorkoutLoggerPage } from './pages/Workouts/WorkoutLogger'
import { ExercisesPage } from './pages/Exercises'
import { ExerciseDetailPage } from './pages/Exercises/ExerciseDetail'
import { ProgressPage } from './pages/Progress'
import { SorenessPage } from './pages/Soreness'
import { ActivityPage } from './pages/Activity'
import { ProfilePage } from './pages/Profile'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-dvh bg-dark-900 max-w-lg mx-auto relative">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/workouts" element={<WorkoutsPage />} />
          <Route path="/workouts/log" element={<WorkoutLoggerPage />} />
          <Route path="/workouts/:id" element={<SplitEditorPage />} />
          <Route path="/exercises" element={<ExercisesPage />} />
          <Route path="/exercises/:id" element={<ExerciseDetailPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/soreness" element={<SorenessPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <BottomNav />
      </div>
    </BrowserRouter>
  )
}
