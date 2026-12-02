import React, { useContext, useEffect, useState } from 'react'
import { LoggedInUserContext } from '../project_context/LoggedInUserContext';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

export default function ManageTrainer() {
  let { userData } = useContext(LoggedInUserContext);

  let [trainers, setTrainers] = useState(null)
  let [trainerDeleted, setTrainerDeleted] = useState(false)

  // search / sort / filter state
  let [searchText, setSearchText] = useState("")
  let [searchBy, setSearchBy] = useState("name")          // name | phone | email | specialization
  let [sortBy, setSortBy] = useState("name")              // name | age | experience | salary
  let [sortOrder, setSortOrder] = useState("asc")
  let [statusFilter, setStatusFilter] = useState("ALL")

  // GET all trainers
  async function getAllTrainers() {
    setTrainerDeleted(false)
    let response = await fetch("http://localhost:8080/api/v1/admin/trainers", {
      method: "get",
      headers: { "Authorization": `Bearer ${userData.jwtToken}` }
    })
    let responseObject = await response.json()
    if (response.ok) {
      setTrainers(responseObject.data)
    } else {
      toast.error(responseObject.message)
    }
  }

  useEffect(() => {
    getAllTrainers()
  }, [trainerDeleted])

  // DELETE trainer
  async function deleteTrainer(id) {
    if (!window.confirm("Are you sure you want to delete this trainer?")) return
    let response = await fetch(`http://localhost:8080/api/v1/admin/trainers/${id}`, {
      method: "delete",
      headers: { "Authorization": `Bearer ${userData.jwtToken}` }
    })
    let responseObject = await response.json()
    if (response.ok) {
      toast.success(responseObject.message)
      setTrainerDeleted(true)
    } else {
      toast.error(responseObject.message)
    }
  }

  // filter -> search -> sort
  let visibleTrainers = trainers
    ? [...trainers]
        .filter(t => statusFilter === "ALL" || t.status === statusFilter)
        .filter(t => String(t[searchBy] ?? "").toLowerCase().includes(searchText.toLowerCase()))
        .sort((a, b) => {
          let x = a[sortBy], y = b[sortBy]
          if (sortBy === "name") { x = (x ?? "").toLowerCase(); y = (y ?? "").toLowerCase() }
          else { x = Number(x ?? 0); y = Number(y ?? 0) }
          if (x < y) return sortOrder === "asc" ? -1 : 1
          if (x > y) return sortOrder === "asc" ? 1 : -1
          return 0
        })
    : []

  // stat cards
  let total = trainers ? trainers.length : 0
  let active = trainers ? trainers.filter(t => t.status === "ACTIVE").length : 0
  let inactive = trainers ? trainers.filter(t => t.status === "INACTIVE").length : 0

  return (
    <div className='container mt-4'>
      <h1 className='text-center mb-4'>Trainer Management</h1>

      {/* stat cards */}
      <div className='row w-75 ms-auto me-auto mb-4 text-center'>
        <div className='col-4'>
          <div className='card bg-primary text-light p-3'>
            <h6>Total Trainers</h6><h3>{total}</h3>
          </div>
        </div>
        <div className='col-4'>
          <div className='card bg-success text-light p-3'>
            <h6>Active Trainers</h6><h3>{active}</h3>
          </div>
        </div>
        <div className='col-4'>
          <div className='card bg-danger text-light p-3'>
            <h6>Inactive Trainers</h6><h3>{inactive}</h3>
          </div>
        </div>
      </div>

      {/* search / sort / filter */}
      <div className='row g-2 mb-4'>
        <div className='col-md-2'>
          <select className='form-select' value={searchBy} onChange={e => setSearchBy(e.target.value)}>
            <option value="name">Name</option>
            <option value="phone">Phone</option>
            <option value="email">Email</option>
            <option value="specialization">Specialization</option>
          </select>
        </div>
        <div className='col-md-4'>
          <input type="text" className='form-control' placeholder={`Search by ${searchBy}`}
            value={searchText} onChange={e => setSearchText(e.target.value)} />
        </div>
        <div className='col-md-2'>
          <select className='form-select' value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="name">Sort: Name</option>
            <option value="age">Sort: Age</option>
            <option value="experience">Sort: Experience</option>
            <option value="salary">Sort: Salary</option>
          </select>
        </div>
        <div className='col-md-2'>
          <select className='form-select' value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
            <option value="all">Direction</option>
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>
        <div className='col-md-2'>
          <select className='form-select' value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="ALL">All status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* trainers table */}
      <div className='table-responsive'>
        <table className="table table-bordered table-striped align-middle">
          <thead className="table-dark" style={{ "--bs-table-bg": "#16244F" }}>
            <tr>
              <th>Photo</th>
              <th>ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Age</th>
              <th>Experience</th>
              <th>Specialization</th>
              <th>Salary</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {
              trainers ? (
                visibleTrainers.length > 0 ? visibleTrainers.map(trainer => (
                  <tr key={trainer.id}>
                    <td>
                      {trainer.profileImage ? (
                      <img src={`http://localhost:8080/uploads/${trainer.profileImage}`} alt={trainer.name}
                       className="rounded-circle" width="40" height="40" style={{ objectFit: "cover" }} />
                       ) : (
                     <div className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center"
                     style={{ width: 40, height: 40 }}>
                     {trainer.name?.charAt(0).toUpperCase()}
                    </div>
                    )}
                  </td>
                    <td>{trainer.id}</td>
                    <td className='text-capitalize'>{trainer.name ?? "-"}</td>
                    <td>{trainer.phone ?? "-"}</td>
                    <td>{trainer.email ?? "-"}</td>
                    <td>{trainer.age ?? "-"}</td>
                    <td>{trainer.experience ?? "-"}</td>
                    <td>{trainer.specialization ?? "-"}</td>
                    <td>{trainer.salary != null ? `₹${trainer.salary}` : "-"}</td>
                    <td>
                      {trainer.status
                        ? <span className={`badge ${trainer.status === "ACTIVE" ? "bg-success" : "bg-danger"}`}>{trainer.status}</span>
                        : "-"}
                    </td>
                    <td>
                      <Link className='btn btn-warning btn-sm me-2' to={`/admin/update-trainer/${trainer.id}`}>Update</Link>
                      <button className='btn btn-danger btn-sm' onClick={() => deleteTrainer(trainer.id)}>Delete</button>
                    </td>
                  </tr>
                )) : <tr><td colSpan={10} className='text-center'>No trainers found</td></tr>
              ) : <tr><td colSpan={10} className='text-center'>Trainers Loading...</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  )
}