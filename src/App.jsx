//style
import "./App.css";
//react
import { Routes, BrowserRouter, Route, Navigate, Outlet } from "react-router-dom";
import { getStoredUser } from "./services/apiClient";

//pages
import Login from "./pages/login";
import Sigin from "./pages/sigin";
import ForgotPassword from "./pages/forgotPassword";
import Home from "./pages/home";
import Explore from "./pages/explore";
import Subject from "./pages/subject";
import ContentPDF from "./pages/contentPDF";
import ContentLink from "./pages/contentLink";
import ContentActivity from "./pages/contentActivity";
import MyContents from "./pages/myContents";
import ContentForm from "./pages/contentForm";
import Annotations from "./pages/annotations";
import AnnotationDetails from "./pages/annotationDetails";
// professor
import TeacherDashboard from "./pages/professor/teacherDashboard";
import CreateSubject from "./pages/professor/createSubject";
// administrador
import AdminRequests from "./pages/admin/adminRequests";
import AdminCourses from "./pages/admin/adminCourses";
import AdminProfiles from "./pages/admin/adminProfiles";

// Telas internas exigem login. Quem protege os dados é o servidor, que confere o token.
function RequireAuth() {
  return getStoredUser()?.token ? <Outlet /> : <Navigate to="/" replace />;
}

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route index path="/" element={<Login />} />
        <Route path="/sigin" element={<Sigin />} />
        <Route path="/esqueci-senha" element={<ForgotPassword />} />
        <Route element={<RequireAuth />}>
          <Route path="/home" element={<Home />} />
          <Route path="/explorar" element={<Explore />} />
          <Route path="/disciplina/:tag" element={<Subject />} />
          <Route path="/conteudo/:id" element={<ContentPDF />} />
          <Route path="/conteudo" element={<ContentPDF />} />
          <Route path="/conteudo-link/:id" element={<ContentLink />} />
          <Route path="/conteudo-link" element={<ContentLink />} />
          <Route path="/conteudo-atividade/:id" element={<ContentActivity />} />
          <Route path="/conteudo-atividade" element={<ContentActivity />} />
          <Route path="/atividades" element={<ContentActivity />} />
          <Route path="/conteudos" element={<MyContents />} />
          <Route path="/conteudos/novo" element={<ContentForm />} />
          <Route path="/conteudos/editar/:id" element={<ContentForm />} />
          <Route path="/anotacoes" element={<Annotations />} />
          <Route path="/anotacoes/:id" element={<AnnotationDetails />} />
          {/* Rotas exclusivas do professor */}
          <Route path="/professor/painel" element={<TeacherDashboard />} />
          <Route path="/professor/criar-materia" element={<CreateSubject />} />
          {/* Rotas exclusivas do administrador */}
          <Route path="/admin" element={<Navigate to="/admin/solicitacoes" replace />} />
          <Route path="/admin/solicitacoes" element={<AdminRequests />} />
          <Route path="/admin/cursos" element={<AdminCourses />} />
          <Route path="/admin/perfis" element={<AdminProfiles />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App;
