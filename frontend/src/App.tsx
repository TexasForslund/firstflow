import type { ReactNode } from 'react'
import { createBrowserRouter, createHashRouter, RouterProvider, type RouteObject } from 'react-router'

import { RequireAuth, RoleHome, RoleRoute } from './auth/RequireAuth'
import { DemoBar } from './components/DemoBar'
import type { Role } from './auth/roles'
import { SchoolPage } from './pages/admin/SchoolPage'
import { Schools } from './pages/admin/Schools'
import { Import } from './pages/admin/Import'
import { Users } from './pages/admin/Users'
import { AcceptInvite } from './pages/auth/AcceptInvite'
import { Login } from './pages/auth/Login'
import { ArchivedClasses } from './pages/classes/ArchiveClass'
import { ClassList } from './pages/classes/ClassList'
import { ClassPage } from './pages/classes/ClassPage'
import { NewClass } from './pages/classes/NewClass'
import { StudentList } from './pages/students/StudentList'
import { StudentPage } from './pages/students/StudentPage'
import { Placeholder } from './pages/Placeholder'
import { Messages } from './pages/messages/Messages'
import { Placements } from './pages/placements/Placements'
import { Settings } from './pages/settings/Settings'
import { AnswerReport } from './pages/student/AnswerReport'
import { CheckIn } from './pages/student/CheckIn'
import { MyApl } from './pages/student/MyApl'
import { MyReports } from './pages/student/MyReports'
import { MyProject } from './pages/student/MyProject'
import { ProjectSummaryPage } from './pages/student/ProjectSummary'
import { GradeBasis } from './pages/students/GradeBasis'
import { ReportPost } from './pages/student/ReportPost'
import { Company } from './pages/supervisor/Company'
import { MyStudents } from './pages/supervisor/MyStudents'
import { Attendance } from './pages/teacher/Attendance'
import { Overview } from './pages/teacher/Overview'
import { ContractPage } from './pages/contracts/ContractPage'
import { AttendanceReview } from './pages/supervisor/AttendanceReview'
import { SupervisorReport } from './pages/supervisor/SupervisorReport'
import { SupervisorStudent } from './pages/supervisor/SupervisorStudent'
import { OldStudentPath, SupervisorStudents } from './pages/supervisor/SupervisorStudents'
import { SupervisorReports } from './pages/supervisor/SupervisorReports'
import { Contracts } from './pages/contracts/Contracts'
import { ProjectPage } from './pages/projects/ProjectPage'
import { Projects } from './pages/projects/Projects'
import { OldStudentHistory, Reports } from './pages/teacher/Reports'
import { ReportRoute } from './pages/teacher/TeacherReport'

const staff: Role[] = ['teacher']
const anyRole: Role[] = ['superadmin', 'school_admin', 'principal', 'syv', 'teacher', 'student', 'supervisor']

function only(roles: Role[], element: ReactNode) {
  return <RoleRoute roles={roles}>{element}</RoleRoute>
}

function placeholder(path: string, roles: Role[], title: string, description: string): RouteObject {
  return { path, element: only(roles, <Placeholder title={title} description={description} />) }
}

const routes: RouteObject[] = [
  { path: '/login', element: <Login /> },
  // Länken i inbjudningsmejlet. Kräver ingen inloggning.
  { path: '/invite/:token', element: <AcceptInvite /> },
  {
    path: '/',
    element: <RequireAuth />,
    children: [
      { index: true, element: <RoleHome /> },

      // Lärare (demodata tills F3 och F11)
      { path: 'overview', element: only(staff, <Overview />) },
      { path: 'reports/:reportId', element: only(staff, <ReportRoute />) },
      // Elevhistorik heter Redovisningar sedan 2026-10-31. Gamla länkar fungerar.
      { path: 'student-history', element: <OldStudentHistory /> },
      { path: 'attendance', element: only(['teacher', 'school_admin', 'principal'], <Attendance />) },
      { path: 'reports', element: only(staff, <Reports />) },
      { path: 'projects', element: only(['teacher', 'supervisor'], <Projects />) },
      { path: 'projects/:projectId', element: only(['teacher', 'supervisor'], <ProjectPage />) },

      // Klasser och elever (B2/F3)
      { path: 'classes', element: only(['school_admin', 'principal'], <ClassList />) },
      { path: 'classes/new', element: only(['teacher', 'school_admin'], <NewClass />) },
      { path: 'classes/archived', element: only(['teacher'], <ArchivedClasses />) },
      {
        path: 'classes/:classId',
        element: only(['teacher', 'school_admin', 'principal', 'superadmin'], <ClassPage />),
      },
      { path: 'students', element: only(['school_admin', 'principal', 'syv'], <StudentList />) },
      {
        path: 'students/:studentId',
        element: only(['teacher', 'school_admin', 'principal', 'syv', 'superadmin'], <StudentPage />),
      },
      { path: 'students/:studentId/underlag', element: only(['teacher'], <GradeBasis />) },

      // Flera roller
      { path: 'messages', element: only(['teacher', 'student', 'supervisor', 'syv'], <Messages />) },
      {
        path: 'messages/:conversationId',
        element: only(['teacher', 'student', 'supervisor', 'syv'], <Messages />),
      },
      { path: 'placements', element: only(['teacher', 'school_admin', 'principal'], <Placements />) },
      { path: 'contracts', element: only(['teacher', 'supervisor', 'student', 'school_admin'], <Contracts />) },
      { path: 'contracts/:contractId', element: only(['teacher', 'supervisor', 'student'], <ContractPage />) },
      { path: 'settings', element: only(anyRole, <Settings />) },

      // Elev (F4, F5, F10, F13)
      { path: 'my-reports', element: only(['student'], <MyReports />) },
      { path: 'my-reports/:reportId', element: only(['student'], <ReportPost />) },
      { path: 'my-projects/:projectId', element: only(['student'], <MyProject />) },
      { path: 'my-projects/:projectId/summary', element: only(['student'], <ProjectSummaryPage />) },
      { path: 'my-reports/:reportId/answer', element: only(['student'], <AnswerReport />) },
      { path: 'my-apl', element: only(['student'], <MyApl />) },
      { path: 'check-in', element: only(['student'], <CheckIn />) },

      // Handledare (F4)
      { path: 'my-students', element: only(['supervisor'], <MyStudents />) },
      // Mina elever och elevens sida (Texas skiss "Handledarens elever", 2026-11-08). Den gamla
      // adressen finns kvar för länkar i notiser och mejl.
      { path: 'supervised-students', element: only(['supervisor'], <SupervisorStudents />) },
      { path: 'supervised-students/:studentId', element: only(['supervisor'], <SupervisorStudent />) },
      { path: 'my-students/:studentId', element: only(['supervisor'], <OldStudentPath />) },
      { path: 'student-reports', element: only(['supervisor'], <SupervisorReports />) },
      { path: 'student-reports/:reportId', element: only(['supervisor'], <SupervisorReport />) },
      { path: 'company', element: only(['supervisor'], <Company />) },
      { path: 'attendance-review', element: only(['supervisor'], <AttendanceReview />) },

      // Skolans ledning och administration
      { path: 'users', element: only(['school_admin', 'principal'], <Users />) },
      { path: 'import', element: only(['school_admin'], <Import />) },
      placeholder('school', ['principal'], 'Översikt', 'Skolans APL i siffror: elever på APL, närvaro och kontrakt.'),
      placeholder(
        'admin-reports',
        ['school_admin', 'principal'],
        'Rapporter',
        'Statsbidragsrapport och underlag för materialersättning. Kommer i F7.',
      ),

      // Superadmin
      { path: 'admin/schools', element: only(['superadmin'], <Schools />) },
      { path: 'admin/schools/:schoolId', element: only(['superadmin'], <SchoolPage />) },

      {
        path: '*',
        element: (
          <Placeholder title="Sidan finns inte" description="Kontrollera adressen eller gå tillbaka till startsidan." />
        ),
      },
    ],
  },
]

// Demobygget publiceras som en statisk sida och använder därför #-adresser.
const router = import.meta.env.VITE_HASH_ROUTER === '1' ? createHashRouter(routes) : createBrowserRouter(routes)

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <DemoBar />
    </>
  )
}
