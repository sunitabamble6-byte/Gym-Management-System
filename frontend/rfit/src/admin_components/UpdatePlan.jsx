import { useContext, useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function UpdatePlan() {
    let { userData } = useContext(LoggedInUserContext)
    let navigateTo = useNavigate()
    let { id } = useParams()

    let [planName, setPlanName] = useState("")
    let [durationMonths, setDurationMonths] = useState("")
    let [fees, setFees] = useState("")
    let [status, setStatus] = useState("ACTIVE")

    useEffect(() => { getPlan() }, [])

    async function getPlan()
    {
        let response = await fetch(`http://localhost:8080/api/v1/admin/plans/${id}`,
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            let p = responseObject.data
            setPlanName(p.planName)
            setDurationMonths(p.durationMonths)
            setFees(p.fees)
            setStatus(p.status)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    async function updatePlan(e)
    {
        e.preventDefault()
        let response = await fetch(`http://localhost:8080/api/v1/admin/plans/${id}`,
            {
                method: "put",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${userData.jwtToken}`
                },
                body: JSON.stringify({
                    planName: planName.trim(),
                    durationMonths: Number(durationMonths),
                    fees: Number(fees),
                    status: status
                })
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            toast.success(responseObject.message)
            navigateTo("/admin/manage-plan")
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    return (
        <div className="container mt-4">
            <h1 className="text-center mb-4">Update Membership Plan</h1>
            <form className="w-50 ms-auto me-auto" onSubmit={updatePlan}>
                <div className="mb-3">
                    <label className="form-label">Plan name</label>
                    <input type="text" className="form-control" value={planName}
                        onChange={(e) => setPlanName(e.target.value)} required />
                </div>
                <div className="mb-3">
                    <label className="form-label">Duration (months)</label>
                    <input type="number" min="1" className="form-control" value={durationMonths}
                        onChange={(e) => setDurationMonths(e.target.value)} required />
                </div>
                <div className="mb-3">
                    <label className="form-label">Fees (₹)</label>
                    <input type="number" min="1" className="form-control" value={fees}
                        onChange={(e) => setFees(e.target.value)} required />
                </div>
                <div className="mb-3">
                    <label className="form-label">Status</label>
                    <select className="form-select" value={status}
                        onChange={(e) => setStatus(e.target.value)}>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>
                </div>
                <button type="submit" className="btn btn-primary me-2">Update Plan</button>
                <button type="button" className="btn btn-secondary"
                    onClick={() => navigateTo("/admin/manage-plan")}>Cancel</button>
            </form>
        </div>
    )
}