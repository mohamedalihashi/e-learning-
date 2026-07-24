import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './components/layout/app-layout';
import { HomePage } from './pages/home';
import { LoginPage } from './pages/login';
import { RegisterPage } from './pages/register';
import { SimplePage } from './pages/simple-page';
import { CatalogPage } from './pages/catalog';
import { CourseDetailPage } from './pages/course-detail';
import { AdminCoursesPage } from './pages/admin-courses';
import { MyLearningPage } from './pages/my-learning';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'courses', element: <CatalogPage /> },
      { path: 'courses/:slug', element: <CourseDetailPage /> },
      { path: 'my-learning', element: <MyLearningPage /> },
      { path: 'admin/courses', element: <AdminCoursesPage /> },
      { path: 'about', element: <SimplePage title="Nagu saabsan" body="Horseed Academy waxay dhistaa waxbarasho online ah oo la heli karo." /> },
      { path: 'contact', element: <SimplePage title="Nala xiriir" body="Foomka xiriirka iyo taageerada ardayda waxay imanayaan wajiga xiga." /> },
      { path: 'privacy', element: <SimplePage title="Privacy Policy" body="Qaanuunka asturnaanta waa la faahfaahin doonaa ka hor production." /> },
      { path: 'terms', element: <SimplePage title="Terms and Conditions" body="Shuruudaha isticmaalka waa la dhamaystiri doonaa ka hor launch." /> },
      { path: 'certificates/verify', element: <SimplePage title="Xaqiiji Certificate" body="Public certificate verification begins in Phase 6." /> }
    ]
  }
]);
