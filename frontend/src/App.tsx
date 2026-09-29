import { Route, Routes } from "react-router-dom";
import Layout from "./components/layout/Layout";
import DashboardPage from "./pages/DashboardPage";
import CurriculumPage from "./pages/CurriculumPage";
import TrainingDashboardPage from "./pages/TrainingDashboardPage";

function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route
                    path="/"
                    element={<DashboardPage />}
                />
            </Route>
            <Route element={<Layout />}>
                <Route
                    path="/curricula/:curriculumId"
                    element={<CurriculumPage />}
                />
            </Route>
            <Route element={<Layout />}>
                <Route
                    path="/curricula/:curriculumId/runs/:runId"
                    element={<TrainingDashboardPage />}
                />
            </Route>
        </Routes>
    );
}

export default App;