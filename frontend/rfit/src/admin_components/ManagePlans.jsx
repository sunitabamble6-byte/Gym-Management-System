import { useContext, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function ManagePlans() {
    let { userData } = useContext(LoggedInUserContext)
    let navigateTo = useNavigate()

    let [plans, setPlans] = useState([])
    let [allPlans, setAllPlans] = useState([]) // only for stat cards

    // filter logic
    let [search, setSearch] = useState(null)
    let [status, setStatus] = useState(null)

    useEffect(() => { filterPlans(search, status) }, [search, status])

    useEffect(() => { getAllPlans() }, [])

    // all plans (for Total / Active / Inactive cards)
    async function getAllPlans()
    {
        let response = await fetch("http://localhost:8080/api/v1/admin/plans",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setAllPlans(responseObject.data)
        }
    }

    // filtered plans (for table)
    async function filterPlans(search, status)
    {
        let BaseURL = "http://localhost:8080/api/v1/admin/plans?"
        let urlParams = new URLSearchParams()

        if (search)
        {
            urlParams.append("planName", search)
        }

        let response = await fetch(BaseURL + urlParams.toString(),
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            let list = responseObject.data
            if (status && status != "all")
            {
                list = list.filter((p) => p.status == status)
            }
            setPlans(list.sort((a, b) => a.durationMonths - b.durationMonths))
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    async function deletePlan(id)
    {
        if (!window.confirm("Remove this plan?"))
        {
            return
        }
        let response = await fetch(`http://localhost:8080/api/v1/admin/plans/${id}`,
            {
                method: "delete",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            toast.success(responseObject.message)
            getAllPlans()
            filterPlans(search, status)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    let totalCount = allPlans.length
    let activeCount = allPlans.filter((p) => p.status == "ACTIVE").length
    let inactiveCount = totalCount - activeCount

    return (
        <div className="container mt-4">
            <h1 className="text-center mb-4">Membership Plan Management</h1>

            {/* plan stat cards */}
            <div className='row w-75 ms-auto me-auto mb-4 text-center'>
                <div className='col-4'>
                    <div className='card bg-primary text-light p-3'>
                        <h6>Total Plans</h6>
                        <h3>{totalCount}</h3>
                    </div>
                </div>
                <div className='col-4'>
                    <div className='card bg-success text-light p-3'>
                        <h6>Active Plans</h6>
                        <h3>{activeCount}</h3>
                    </div>
                </div>
                <div className='col-4'>
                    <div className='card bg-danger text-light p-3'>
                        <h6>Inactive Plans</h6>
                        <h3>{inactiveCount}</h3>
                    </div>
                </div>
            </div>

            {/* search / filter */}
            <div className="row g-2 mb-4">
                <div className="col-md-8">
                    <input type="text" className="form-control" placeholder="Search by plan name"
                        onChange={(e) => setSearch(e.target.value)} />
                </div>
                <div className="col-md-4">
                    <select className="form-select" onChange={(e) => setStatus(e.target.value)}>
                        <option value="all">All status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>
                </div>
            </div>
            <div className="text-end mb-3">
                <button className="btn btn-primary" onClick={() => navigateTo("/admin/add-plan")}>
                    + Add Plan
                </button>
            </div>

            {/* table */}
            <div className="table-responsive">
                <table className="table table-bordered table-striped align-middle text-nowrap">
                    <thead className="table-dark" style={{ "--bs-table-bg": "#16244F" }}>
                        <tr>
                            <th>ID</th>
                            <th>Plan name</th>
                            <th>Duration (months)</th>
                            <th>Fees</th>
                            <th>Per month</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            plans.length == 0 ?
                                <tr>
                                    <td colSpan="7" className="text-center">No plans found</td>
                                </tr>
                                :
                                plans.map((p) =>
                                    <tr key={p.id}>
                                        <td>{p.id}</td>
                                        <td>{p.planName}</td>
                                        <td>{p.durationMonths}</td>
                                        <td>₹{Number(p.fees).toLocaleString("en-IN")}</td>
                                        <td>₹{Math.round(p.fees / p.durationMonths).toLocaleString("en-IN")}</td>
                                        <td>
                                            <span className={p.status == "ACTIVE" ? "badge bg-success" : "badge bg-danger"}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td className="text-nowrap">
                                            <button className="btn btn-sm btn-warning me-2"
                                                onClick={() => navigateTo(`/admin/update-plan/${p.id}`)}>Update</button>
                                            <button className="btn btn-sm btn-danger"
                                                onClick={() => deletePlan(p.id)}>Delete</button>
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