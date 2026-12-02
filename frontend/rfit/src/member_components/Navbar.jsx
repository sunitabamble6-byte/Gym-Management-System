import React, { useContext } from 'react'
import { Link } from 'react-router-dom'
import { LoggedInUserContext } from '../project_context/LoggedInUserContext';

export default function Navbar() {
  let { userData, setUserData } = useContext(LoggedInUserContext)
  console.log(userData);

  function logout()
  {
    localStorage.removeItem("userData")
    setUserData(null)
  }
  return (
    <div>
      <nav className="navbar navbar-expand-lg rounded-3 m-2" data-bs-theme="dark" style={{ backgroundColor: "#16244F" }}>
      <div className="container-fluid">
      <Link className="navbar-brand" to={"/"}><i className="bi bi-house-heart-fill"></i>&nbsp; Rfit</Link>
      <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
      <span className="navbar-toggler-icon"></span>
      </button>
      <div className="collapse navbar-collapse" id="navbarSupportedContent">
      <ul className="navbar-nav me-auto mb-2 mb-lg-0">
        <li className="nav-item">
              <Link className="nav-link active" aria-current="page" to={"/"}>Home</Link>
                {/* <a className="nav-link active" aria-current="page" href="#">Home</a> */}
              </li>
        <li className="nav-item">
                {/* <a className="nav-link active" aria-current="page" href="#">About</a> */}
                <Link className="nav-link active" aria-current="page" to={"/about"}>About</Link>
              </li>
        

      </ul>
        <div>
             <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              {
                userData?
                <>
                   
                <li className="nav-item">
                 <Link className="nav-link active" aria-current="page" to={"/Memberships"}>Memberships</Link>
                </li>
                <li className="nav-item">
                
                </li><button className="nav-link btn btn-link text-white"  onClick={logout}> Logout</button>
                </>:
                <>
                  <li className="nav-item">
                    <Link className="nav-link active" aria-current="page" to={"/register"}>Register</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link active" aria-current="page" to={"/login"}>Login</Link>
                  </li>
                </>
              }
             </ul>
            </div>
        


        

        
      
    </div>
  </div>
</nav>
    </div>
  )
}
