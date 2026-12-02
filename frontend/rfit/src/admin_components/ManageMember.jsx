import { useContext, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function ManageMembers() {
    let { userData } = useContext(LoggedInUserContext)
    let navigateTo = useNavigate()

    let [members, setMembers] = useState([])
    let [allMembers, setAllMembers] = useState([]) // only for stat cards

    //filter logic
    let [searchBy, setSearchBy] = useState("name")
    let [search, setSearch] = useState(null)
    let [sortBy, setSortBy] = useState(null)
    let [sortDirection, setSortDirection] = useState(null)
    let [status, setStatus] = useState(null)

    useEffect(() => { filterMembers(searchBy, search, sortBy, sortDirection, status) },
        [searchBy, search, sortBy, sortDirection, status])

    useEffect(() => { getAllMembers() }, [])

    // all members (for Total / Active / Inactive cards)
    async function getAllMembers()
    {
        let response = await fetch("http://localhost:8080/api/v1/admin/members",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setAllMembers(responseObject.data)
        }
    }

    // filtered members (for table)
    async function filterMembers(searchBy, search, sortBy, sortDirection, status)
    {
        let BaseURL = "http://localhost:8080/api/v1/admin/members?"
        let urlParams = new URLSearchParams()

        if (search)
        {
            urlParams.append("searchBy", searchBy)
            urlParams.append("search", search)
        }
        if (sortBy && sortBy != "all")
        {
            urlParams.append("sortBy", sortBy)
        }
        if (sortDirection && sortDirection != "all")
        {
            urlParams.append("sortDirection", sortDirection)
        }
        if (status && status != "all")
        {
            urlParams.append("status", status)
        }

        let response = await fetch(BaseURL + urlParams.toString(),
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setMembers(responseObject.data)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    async function deleteMember(id)
    {
        if (!window.confirm("Delete this member?"))
        {
            return
        }
        let response = await fetch(`http://localhost:8080/api/v1/admin/members/${id}`,
            {
                method: "delete",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            toast.success(responseObject.message)
            getAllMembers()
            filterMembers(searchBy, search, sortBy, sortDirection, status)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    let totalCount = allMembers.length
    let activeCount = allMembers.filter((m) => m.status == "ACTIVE").length
    let inactiveCount = totalCount - activeCount

    return (
        <div className="container mt-4">
            <h1 className="text-center mb-4">Member Management</h1>

            {/* member stat cards */}
            <div className='row w-75 ms-auto me-auto mb-4 text-center'>
                <div className='col-4'>
                    <div className='card bg-primary text-light p-3'>
                        <h6>Total Members</h6>
                        <h3>{totalCount}</h3>
                    </div>
                </div>
                <div className='col-4'>
                    <div className='card bg-success text-light p-3'>
                        <h6>Active Members</h6>
                        <h3>{activeCount}</h3>
                    </div>
                </div>
                <div className='col-4'>
                    <div className='card bg-danger text-light p-3'>
                        <h6>Inactive Members</h6>
                        <h3>{inactiveCount}</h3>
                    </div>
                </div>
            </div>

            {/* search / filter / sort */}
            <div className="row g-2 mb-4">
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setSearchBy(e.target.value)}>
                        <option value="name">Name</option>
                        <option value="phone">Phone</option>
                        <option value="email">Email</option>
                    </select>
                </div>
                <div className="col-md-4">
                    <input type="text" className="form-control" placeholder={`Search by ${searchBy}`}
                        onChange={(e) => setSearch(e.target.value)} />
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setSortBy(e.target.value)}>
                        <option value="all">Sort by</option>
                        <option value="name">Name</option>
                        <option value="age">Age</option>
                        <option value="joiningDate">Joining date</option>
                    </select>
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setSortDirection(e.target.value)}>
                        <option value="all">Direction</option>
                        <option value="asc">Ascending</option>
                        <option value="desc">Descending</option>
                    </select>
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setStatus(e.target.value)}>
                        <option value="all">All status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>
                </div>
            </div>
            <div className="text-end mb-3">
                <button className="btn btn-primary" onClick={() => navigateTo("/admin/add-membership")}>
                    + Add Membership
                </button>
             </div>

            {/* table */}
            <div className="table-responsive">
                <table className="table table-bordered table-striped align-middle text-nowrap">
                    <thead className="table-dark" style={{ "--bs-table-bg": "#16244F" }}>
                        <tr>
                            <th>Photo</th>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Phone</th>
                            <th>Email</th>
                            <th>Age</th>
                            <th>Gender</th>
                            <th>Address</th>
                            <th>Weight</th>
                            <th>Height</th>
                            <th>Joining date</th>
                            <th>Trainer</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            members.length == 0 ?
                                <tr>
                                    <td colSpan="14" className="text-center">No members found</td>
                                </tr>
                                :
                                members.map((m) =>
                                    <tr key={m.id}>
                                        <td>
                                          {m.profileImage ? (
                                          <img
                                          src={`http://localhost:8080/uploads/${m.profileImage}`}
                                          alt={m.name}
                                          className="rounded-circle"
                                          width="40" height="40"
                                          style={{ objectFit: "cover" }} />
                                          ) : (
                                        <div className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center"
                                          style={{ width: 40, height: 40 }}>
                                          {m.name?.charAt(0).toUpperCase()}
                                        </div>
                                        )}
                                        </td>
                                        <td>{m.id}</td>
                                        <td>{m.name}</td>
                                        <td>{m.phone}</td>
                                        <td>{m.email}</td>
                                        <td>{m.age}</td>
                                        <td>{m.gender}</td>
                                        <td>{m.address}</td>
                                        <td>{m.weight}</td>
                                        <td>{m.height}</td>
                                        <td>{m.joiningDate}</td>
                                        <td>{m.trainerName ?? m.trainer?.name ?? "Not Assigned"}</td>
                                        <td>
                                            <span className={m.status == "ACTIVE" ? "badge bg-success" : "badge bg-danger"}>
                                                {m.status}
                                            </span>
                                        </td>
                                        <td className="text-nowrap">
                                            <button className="btn btn-sm btn-warning me-2"
                                                onClick={() => navigateTo(`/admin/update-member/${m.id}`)}>Update</button>
                                            <button className="btn btn-sm btn-danger"
                                                onClick={() => deleteMember(m.id)}>Delete</button>
                                        </td>
                                    </tr>
                                )
                        }
                    </tbody>
                </table>
            </div>
        </div>
    )
}