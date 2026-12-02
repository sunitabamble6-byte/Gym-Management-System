import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Home from './member_components/Home'
import Login from './common_components/Login'
import Register from './common_components/Register'
import '../node_modules/bootstrap/dist/css/bootstrap.min.css'
import '../node_modules/bootstrap/dist/js/bootstrap.bundle.min.js'
import '../node_modules/bootstrap-icons/font/bootstrap-icons.min.css'
import LoggedInUserProvider from './project_context/LoggedInUserContext.jsx'
import { Bounce, ToastContainer } from 'react-toastify'
import ManageTrainer from './admin_components/ManageTrainer.jsx'
import ManagePayment from './admin_components/ManagePayment.jsx'
import ManageMembership from './admin_components/ManageMembership.jsx'
import AdminDashboard from './admin_components/AdminDashboard.jsx'
import ManageAttendance from './admin_components/ManageAttendance.jsx'
import MemberProfile from './member_components/MemberProfile.jsx'
import TrainerDashboard from './trainer_components/TrainerDashboard.jsx'
import MemberWorkoutPlan from './member_components/MemberWorkoutPlan.jsx'
import MemberAttendance from './member_components/MemberAttendance.jsx'
import MemberMembership from './member_components/MemberMembership.jsx'
import MemberPayment from './member_components/MemberPayment.jsx'
import MemberDashboard from './member_components/MemberDashboard.jsx'
import MyMember from './trainer_components/MyMember.jsx'
import TrainerWorkoutPlans from './trainer_components/TrainerWorkoutPlans.jsx'
import MemberAttendanceView from './trainer_components/MemberAttendanceView.jsx'
import TrainerProfile from './trainer_components/TrainerProfile.jsx'
import ManageMembers from './admin_components/ManageMember.jsx'
import UpdateMember from './admin_components/UpdateMember.jsx'
import UpdateTrainer from './admin_components/UpdateTrainer.jsx'
import UpdateMembership from './admin_components/UpdateMembership.jsx'
import UpdateAttendance from './admin_components/UpdateAttendance.jsx'
import AddAttendance from './admin_components/AddAttendance.jsx'
import AddWorkoutPlan from './trainer_components/AddWorkoutPlan.jsx'
import UpdateWorkoutPlan from './trainer_components/UpdateWorkoutPlan.jsx'
import TrainerUpdateAttendance from './trainer_components/TrainerUpdateAttendance.jsx'
import AddMembership from './admin_components/AddMembership.jsx'
import AdminHome from './admin_components/AdminHome.jsx'
import AddPayment from './admin_components/AddPayment.jsx'
import Memberships from './common_components/Memberships.jsx'
import About from './common_components/About.jsx'
import HomePage from './common_components/HomePage.jsx'
import ManagePlans from './admin_components/ManagePlans.jsx'
import AddPlan from './admin_components/AddPlan.jsx'
import UpdatePlan from './admin_components/UpdatePlan.jsx'




 const projectRouts=createBrowserRouter([
    {
    path:"/",
    element:<Home/>,
    children:
    [
      { index: true, element: <HomePage /> },
      { path: "/about", element: <About /> },
      { path: "/memberships", element: <Memberships /> },
      { path : "/login" , element: <Login/>},
      { path : "/register" , element: <Register/>},
      
    ]
    } ,
    {
    path:"/admin",
    element:<AdminDashboard/>,
    children:
    [
      { index: true, element: <AdminHome/> },
      { path: "/admin/manage-member", element: <ManageMembers/> },
      { path: "/admin/update-member/:id", element: <UpdateMember/> },
      { path :"/admin/manage-trainer", element:<ManageTrainer/>},
      { path: "/admin/update-trainer/:id", element: <UpdateTrainer/> },
      { path :"/admin/manage-membership", element:<ManageMembership/>},
      { path:"/admin/update-membership/:membershipId" ,element:<UpdateMembership />},
      { path :"/admin/manage-payment", element:<ManagePayment/>},
      { path :"/admin/add-payment", element:<AddPayment/>},
      { path :"/admin/manage-attendance", element:<ManageAttendance/>},
      { path:"/admin/add-attendance" ,element:<AddAttendance/>},
      { path:"/admin/update-attendance/:attendanceId", element:<UpdateAttendance />} ,
      { path:"/admin/add-membership", element:<AddMembership />},
      { path: "/admin/add-membership", element: <AddMembership /> },
{ path: "/admin/manage-plan", element: <ManagePlans /> },
 { path: "/admin/add-plan", element: <AddPlan/> },
 { path: "/admin/update-plan/:id", element: <UpdatePlan /> }
      
    ]
    },
    {
    path: "/member",
    element: <MemberDashboard/>,
    children: [
    { index: true, element: <MemberProfile/> },
    { path: "/member/profile", element: <MemberProfile/> },
    { path: "/member/workout-plans", element: <MemberWorkoutPlan /> },
    { path: "/member/attendance", element: <MemberAttendance /> },
    { path: "/member/membership", element: <MemberMembership /> },
    { path: "/member/payments", element: <MemberPayment /> }
    ]
    },
    {
    path: "/trainer",
    element: <TrainerDashboard/>,
    children: [
  { index: true, element: <TrainerProfile /> },
  { path: "/trainer/profile", element: <TrainerProfile /> },
  { path: "/trainer/members", element: <MyMember/> },
  { path: "/trainer/workout-plans", element: <TrainerWorkoutPlans /> },
  { path: "/trainer/add-workout-plan", element: <AddWorkoutPlan /> },
  { path: "/trainer/update-workout-plan/:id", element: <UpdateWorkoutPlan/>},
  { path: "/trainer/update-attendance/:attendanceId", element: <TrainerUpdateAttendance /> },
  { path: "/trainer/member-attendance", element: <MemberAttendanceView /> }
]
  }

         
 ])
  createRoot(document.getElementById('root')).render(
   <>
      <LoggedInUserProvider>
        <RouterProvider router={projectRouts}/>
      </LoggedInUserProvider>
      <ToastContainer
        position="top-right"
        autoClose={1000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Bounce}
        />
  </>
)
