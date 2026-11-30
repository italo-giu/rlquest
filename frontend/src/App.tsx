import { Route, Routes } from "react-router-dom";
import Layout from "./components/layout/Layout";
import DashboardPage from "./pages/DashboardPage";
import CurriculumPage from "./pages/CurriculumPage";
import TrainingDashboardPage from "./pages/TrainingDashboardPage";
import CurriculumBuilderPage from "./pages/CurriculumBuilderPage";
import CurriculaPage from "./pages/CurriculaPage";
import EnvironmentsPage from "./pages/EnvironmentsPage";
import PlatformerEnvironmentEditorPage from "./pages/PlatformerEnvironmentEditorPage";
import ModelsPage from "./pages/ModelsPage";
import CreateModelPage from "./pages/CreateModelPage";
import ModelDetailsPage from "./pages/ModelDetailsPage";

function App() {
    return (
        <Routes>
            <Route element={<Layout />}>

                <Route
                    path="/"
                    element={<DashboardPage />}
                />

                <Route
                    path="/curricula"
                    element={<CurriculaPage />}
                />

                <Route
                    path="/curricula/:curriculumId"
                    element={<CurriculumPage />}
                />

                <Route
                    path="/curricula/:curriculumId/edit"
                    element={<CurriculumBuilderPage />}
                />

                <Route
                    path="/curricula/:curriculumId/runs/:runId"
                    element={<TrainingDashboardPage />}
                />

                <Route
                    path="/environments"
                    element={<EnvironmentsPage />}
                />

                <Route
                    path="/environments/:environmentId/edit"
                    element={<PlatformerEnvironmentEditorPage />}
                />

                <Route
                    path="/models"
                    element={<ModelsPage />}
                />

                <Route
                    path="/models/new"
                    element={<CreateModelPage />}
                />

                <Route
                    path="/models/:modelId"
                    element={<ModelDetailsPage />}
                />

                <Route
                    path="/runs/:runId"
                    element={<TrainingDashboardPage />}
                />

            </Route>
        </Routes>
    );
}

export default App;