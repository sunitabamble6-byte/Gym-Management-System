import React, { useContext } from 'react'
import { LoggedInUserContext } from '../project_context/LoggedInUserContext'
import { Link, useNavigate } from 'react-router-dom'

export default function MemberNavbar() {
  let { userData, setUserData } = useContext(LoggedInUserContext)
  let navigateTo = useNavigate()

  function logout() {
    localStorage.removeItem("userData")
    setUserData(null)
    navigateTo("/")
  }

  return (
    <div>
        <nav className="navbar navbar-expand-lg rounded-3 m-2" data-bs-theme="dark" style={{ backgroundColor: "#16244F", "--bs-navbar-color": "#fff", "--bs-navbar-hover-color": "#fff", "--bs-navbar-active-color": "#fff" }}>
        <div className="container-fluid">
          <Link className="navbar-brand" to={"/member"}>
            <i className="bi bi-house-heart-fill">&nbsp; Rfit</i>
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#memberNavbar"
            aria-controls="memberNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="memberNavbar">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <Link className="nav-link" to={"/member/profile"}>My Profile</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to={"/member/workout-plans"}>My WorkoutPlans</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to={"/member/attendance"}>My Attendance</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to={"/member/membership"}>My Membership</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to={"/member/payments"}>My Payments</Link>
              </li>
            </ul>
            <ul className="navbar-nav mb-2 mb-lg-0">
              <li className="nav-item">
                <button className="nav-link btn btn-link" onClick={logout}>Logout</button>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </div>
  )
}