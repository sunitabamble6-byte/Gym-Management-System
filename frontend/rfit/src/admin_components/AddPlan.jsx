import { useContext, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function AddPlan() {
    let { userData } = useContext(LoggedInUserContext)
    let navigateTo = useNavigate()

    let [planName, setPlanName] = useState("")
    let [durationMonths, setDurationMonths] = useState("")
    let [fees, setFees] = useState("")

    async function addPlan(e)
    {
        e.preventDefault()
        let response = await fetch("http://localhost:8080/api/v1/admin/plans",
            {
                method: "post",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${userData.jwtToken}`
                },
                body: JSON.stringify({
                    planName: planName.trim(),
                    durationMonths: Number(durationMonths),
                    fees: Number(fees),
                    status: "ACTIVE"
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
            <h1 className="text-center mb-4">Add Membership Plan</h1>
            <form className="w-50 ms-auto me-auto" onSubmit={addPlan}>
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
                <button type="submit" className="btn btn-primary me-2">Add Plan</button>
                <button type="button" className="btn btn-secondary"
                    onClick={() => navigateTo("/admin/manage-plan")}>Cancel</button>
            </form>
        </div>
    )
}