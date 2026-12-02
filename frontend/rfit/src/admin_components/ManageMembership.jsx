import { useContext, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function ManageMembership() {
    let { userData } = useContext(LoggedInUserContext)
    let navigateTo = useNavigate()

    let [memberships, setMemberships] = useState([])
    let [allMemberships, setAllMemberships] = useState([]) // only for stat cards

    //filter logic
    let [planName, setPlanName] = useState(null)
    let [memberName, setMemberName] = useState(null)
    let [status, setStatus] = useState(null)
    let [sortField, setSortField] = useState(null)       // fees / endDate
    let [sortDirection, setSortDirection] = useState(null) // asc / desc

    useEffect(() => { filterMemberships(planName, memberName, status, sortField, sortDirection) },
        [planName, memberName, status, sortField, sortDirection])

    useEffect(() => { getAllMemberships() }, [])

    // all memberships (for Total / Active / Inactive cards)
    async function getAllMemberships()
    {
        let response = await fetch("http://localhost:8080/api/v1/admin/membership",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setAllMemberships(responseObject.data)
        }
    }

    // filtered memberships (for table)
    async function filterMemberships(planName, memberName, status, sortField, sortDirection)
    {
        let BaseURL = "http://localhost:8080/api/v1/admin/membership?"
        let urlParams = new URLSearchParams()

        if (planName)
        {
            urlParams.append("planName", planName)
        }
        if (memberName)
        {
            urlParams.append("memberName", memberName)
        }
        if (status && status != "all")
        {
            urlParams.append("status", status)
        }
        if (sortField && sortField != "all" && sortDirection && sortDirection != "all")
        {
            if (sortField == "fees")
            {
                urlParams.append("feesSort", sortDirection)
            }
            else
            {
                urlParams.append("endDateSort", sortDirection)
            }
        }

        let response = await fetch(BaseURL + urlParams.toString(),
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setMemberships(responseObject.data)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    async function deleteMembership(id)
    {
        if (!window.confirm("Delete this membership?"))
        {
            return
        }
        let response = await fetch(`http://localhost:8080/api/v1/admin/membership/${id}`,
            {
                method: "delete",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            toast.success(responseObject.message)
            getAllMemberships()
            filterMemberships(planName, memberName, status, sortField, sortDirection)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    let totalCount = allMemberships.length
    let activeCount = allMemberships.filter((m) => m.status == "ACTIVE").length
    let inactiveCount = totalCount - activeCount

    return (
        <div className="container mt-4">
            <h1 className="text-center mb-4">Membership Management</h1>

            {/* membership stat cards */}
<div className='row w-75 ms-auto me-auto mb-4 text-center'>
    <div className='col-4'>
        <div className='card bg-primary text-light p-3'>
            <h6>Total Memberships</h6>
            <h3>{totalCount}</h3>
        </div>
    </div>

    <div className='col-4'>
        <div className='card bg-success text-light p-3'>
            <h6>Active Memberships</h6>
            <h3>{activeCount}</h3>
        </div>
    </div>

    <div className='col-4'>
        <div className='card bg-danger text-light p-3'>
            <h6>Inactive Memberships</h6>
            <h3>{inactiveCount}</h3>
        </div>
    </div>
</div>

            {/* search / filter / sort */}
            <div className="row g-2 mb-4">
                <div className="col-md-3">
                    <input type="text" className="form-control" placeholder="Search by plan name"
                        onChange={(e) => setPlanName(e.target.value)} />
                </div>
                <div className="col-md-3">
                    <input type="text" className="form-control" placeholder="Search by member name"
                        onChange={(e) => setMemberName(e.target.value)} />
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setStatus(e.target.value)}>
                        <option value="all">All status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setSortField(e.target.value)}>
                        <option value="all">Sort by</option>
                        <option value="fees">Fees</option>
                        <option value="endDate">End date</option>
                    </select>
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setSortDirection(e.target.value)}>
                        <option value="all">Direction</option>
                        <option value="asc">Low to high</option>
                        <option value="desc">High to low</option>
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
                <table className="table table-bordered table-striped align-middle">
                    <thead className="table-dark" style={{ "--bs-table-bg": "#16244F" }}>
                        <tr>
                            <th>ID</th>
                            <th>Member</th>
                            <th>Plan</th>
                            <th>Duration (months)</th>
                            <th>Fees</th>
                            <th>Start date</th>
                            <th>End date</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            memberships.length == 0 ?
                                <tr>
                                    <td colSpan="9" className="text-center">No memberships found</td>
                                </tr>
                                :
                                memberships.map((m) =>
                                    <tr key={m.id}>
                                        <td>{m.id}</td>
                                        <td>{m.member?.name}</td>
                                        <td>{m.plan?.planName }</td>
                                        <td>{m.plan?.durationMonths}</td>
                                        <td>₹{m.plan?.fees}</td>
                                        <td>{m.startDate}</td>
                                        <td>{m.endDate}</td>
                                        <td>
                                            <span className={m.status == "ACTIVE" ? "badge bg-success" : "badge bg-danger"}>
                                                {m.status}
                                            </span>
                                        </td>
                                        <td>
                                            <button className="btn btn-sm btn-warning me-2"
                                                onClick={() => navigateTo(`/admin/update-membership/${m.id}`)}>
                                                Update
                                            </button>
                                            <button className="btn btn-sm btn-danger"
                                                onClick={() => deleteMembership(m.id)}>
                                                Delete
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



