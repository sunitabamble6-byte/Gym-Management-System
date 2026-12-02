import React, { useContext } from 'react'
import { LoggedInUserContext } from '../project_context/LoggedInUserContext'
import { Link, useNavigate } from 'react-router-dom'

export default function AdminNavbar() {
  let { userData, setUserData }=useContext(LoggedInUserContext)
   let navigateTo=useNavigate()
    function logout()
    {
        localStorage.removeItem("userData")
        setUserData(null)
        navigateTo("/")
    }
  return (
    <div>
      <nav className="navbar navbar-expand-lg rounded-3 m-2" data-bs-theme="dark" style={{ backgroundColor: "#16244F" }}>
        <div className="container-fluid">
          <Link className="navbar-brand" to={"/admin"}><i className="bi bi-house-heart-fill">&nbsp; Rfit</i> </Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#adminNavbar" aria-controls="adminNavbar" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="adminNavbar">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <Link className="nav-link active" aria-current="page" to={"/admin/manage-member"}>Members</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" aria-current="page" to={"/admin/manage-trainer"}>Trainers</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" aria-current="page" to={"/admin/manage-membership"}>Memberships</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" aria-current="page" to={"/admin/manage-payment"}>Payments</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" aria-current="page" to={"/admin/manage-attendance"}>Attendances</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" aria-current="page" to={"/admin/manage-plan"}>Plans</Link>
              </li>

            </ul>
            <div>
             <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                <li className="nav-item">
                  <button className="nav-link btn btn-link text-white" onClick={logout}>Logout</button>
                </li>
             </ul>
            </div>
          </div>
        </div>
      </nav>
    </div>
  )
}


