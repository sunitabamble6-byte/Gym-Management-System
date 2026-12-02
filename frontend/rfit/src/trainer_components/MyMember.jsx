import { useContext, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function MyMember() {
    let { userData } = useContext(LoggedInUserContext)
    let navigateTo = useNavigate()

    let [members, setMembers] = useState([])
    let [allMembers, setAllMembers] = useState([]) // only for stat cards

    //filter logic
    let [search, setSearch] = useState(null)
    let [status, setStatus] = useState(null)
    let [gender, setGender] = useState(null)
    let [sortField, setSortField] = useState(null)       // name / joiningDate / age
    let [sortDirection, setSortDirection] = useState(null) // asc / desc

    useEffect(() => { filterMembers(search, status, gender, sortField, sortDirection) },
        [search, status, gender, sortField, sortDirection])

    useEffect(() => { getAllMembers() }, [])

    // all my members (for Total / Active / Expiring cards)
    async function getAllMembers()
    {
        let response = await fetch("http://localhost:8080/api/v1/trainer/members/search",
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
    async function filterMembers(search, status, gender, sortField, sortDirection)
    {
        let BaseURL = "http://localhost:8080/api/v1/trainer/members/search?"
        let urlParams = new URLSearchParams()

        if (search)
        {
            urlParams.append("search", search)
        }
        if (status && status != "all")
        {
            urlParams.append("status", status)
        }
        if (gender && gender != "all")
        {
            urlParams.append("gender", gender)
        }
        if (sortField && sortField != "all")
        {
            urlParams.append("sortField", sortField)
        }
        if (sortDirection && sortDirection != "all")
        {
            urlParams.append("sortDirection", sortDirection)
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

    function daysLeft(endDate)
    {
        let today = new Date()
        today.setHours(0, 0, 0, 0)
        return Math.round((new Date(endDate) - today) / (1000 * 60 * 60 * 24))
    }

    let totalCount = allMembers.length
    let activeCount = allMembers.filter((m) => m.status == "ACTIVE").length
    let noPlanCount = allMembers.filter((m) => !m.planName).length
    let expiringCount = allMembers.filter((m) => m.planEndDate && daysLeft(m.planEndDate) <= 7).length

    return (
        <div className="container mt-4">
            <h1 className="text-center mb-4">My Members</h1>

            {/* member stat cards */}
            <div className='row w-75 ms-auto me-auto mb-4 text-center'>
                <div className='col-3'>
                    <div className='card bg-primary text-light p-3'>
                        <h6>Total Members</h6>
                        <h3>{totalCount}</h3>
                    </div>
                </div>
                <div className='col-3'>
                    <div className='card bg-success text-light p-3'>
                        <h6>Active</h6>
                        <h3>{activeCount}</h3>
                    </div>
                </div>
                <div className='col-3'>
                    <div className='card bg-warning p-3'>
                        <h6>Expiring in 7 days</h6>
                        <h3>{expiringCount}</h3>
                    </div>
                </div>
                <div className='col-3'>
                    <div className='card bg-secondary text-light p-3'>
                        <h6>No active plan</h6>
                        <h3>{noPlanCount}</h3>
                    </div>
                </div>
            </div>

            {/* search / filter / sort */}
            <div className="row g-2 mb-4">
                <div className="col-md-3">
                    <input type="text" className="form-control" placeholder="Search by name or phone"
                        onChange={(e) => setSearch(e.target.value)} />
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setStatus(e.target.value)}>
                        <option value="all">All status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setGender(e.target.value)}>
                        <option value="all">All genders</option>
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                    </select>
                </div>
                <div className="col-md-3">
                    <select className="form-select" onChange={(e) => setSortField(e.target.value)}>
                        <option value="all">Sort by</option>
                        <option value="name">Name</option>
                        <option value="joiningDate">Joining date</option>
                        <option value="age">Age</option>
                    </select>
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setSortDirection(e.target.value)}>
                        <option value="all">Direction</option>
                        <option value="asc">Ascending</option>
                        <option value="desc">Descending</option>
                    </select>
                </div>
            </div>

            {/* table */}
            <div className="table-responsive">
                <table className="table table-bordered table-striped align-middle">
                    <thead className="table-dark" style={{ "--bs-table-bg": "#16244F" }}>
                        <tr>
                            <th>Name</th>
                            <th>Phone</th>
                            <th>Email</th>
                            <th>Age</th>
                            <th>Gender</th>
                            <th>Weight (kg)</th>
                            <th>Height (cm)</th>
                            <th>Joined</th>
                            <th>Status</th>
                            <th>Membership Plan</th>
                            <th>Expiry</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            members.length == 0 ?
                                <tr>
                                    <td colSpan="12" className="text-center">No members found</td>
                                </tr>
                                :
                                members.map((m) =>
                                    <tr key={m.id}>
                                        <td>{m.name}</td>
                                        <td>{m.phone ?? "-"}</td>
                                        <td>{m.email ?? "-"}</td>
                                        <td>{m.age ?? "-"}</td>
                                        <td>{m.gender ?? "-"}</td>
                                        <td>{m.weight ?? "-"}</td>
                                        <td>{m.height ?? "-"}</td>
                                        <td>{m.joiningDate ?? "-"}</td>
                                        <td>
                                            <span className={m.status == "ACTIVE" ? "badge bg-success" : "badge bg-danger"}>
                                                {m.status}
                                            </span>
                                        </td>
                                        <td>{m.planName ?? "No active plan"}</td>
                                        <td>
                                            {
                                                m.planEndDate ?
                                                    <span className={daysLeft(m.planEndDate) <= 7 ? "badge bg-warning text-dark" : ""}>
                                                        {m.planEndDate}
                                                    </span>
                                                    :
                                                    "-"
                                            }
                                        </td>
                                        <td>
                                            <button className="btn btn-sm btn-primary"
                                                onClick={() => navigateTo("/trainer/add-workout-plan", { state: { memberId: m.id } })}>
                                                Set plan
                                            </button>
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