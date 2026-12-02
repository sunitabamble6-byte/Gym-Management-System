import { useContext, useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function AddMembership() {
    let { userData } = useContext(LoggedInUserContext)
    let navigateTo = useNavigate()
    let location = useLocation()

    let [members, setMembers] = useState([])
    let [plans, setPlans] = useState([])

    let [memberId, setMemberId] = useState(location.state?.memberId || "")
    let [planId, setPlanId] = useState("")
    let [startDate, setStartDate] = useState("")

    useEffect(() => { getMembers(); getPlans() }, [])

    async function getMembers()
    {
        let response = await fetch("http://localhost:8080/api/v1/admin/members",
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

    async function getPlans()
    {
        let response = await fetch("http://localhost:8080/api/v1/admin/plans",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setPlans(responseObject.data)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    async function addMembership(e)
    {
        e.preventDefault()
        let body = {
            member: { id: memberId },
            plan: { id: planId }
        }
        if (startDate)
        {
            body.startDate = startDate
        }

        let response = await fetch("http://localhost:8080/api/v1/admin/membership",
            {
                method: "post",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${userData.jwtToken}`
                },
                body: JSON.stringify(body)
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            toast.success(responseObject.message)
            navigateTo("/admin/manage-membership")
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    let activePlans = plans.filter((p) => p.status == "ACTIVE")
    let selectedPlan = activePlans.find((p) => p.id == planId)

    return (
        <div className="container mt-4 w-50">
            <h1 className="text-center mb-4">Add Membership</h1>

            <form onSubmit={addMembership}>
                <select className="form-select mb-3" value={memberId} required
                    onChange={(e) => setMemberId(e.target.value)}>
                    <option value="">Select member</option>
                    {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>

                <select className="form-select mb-3" value={planId} required
                    onChange={(e) => setPlanId(e.target.value)}>
                    <option value="">Select plan</option>
                    {activePlans.map((p) => <option key={p.id} value={p.id}>{p.planName}</option>)}
                </select>

                {selectedPlan &&
                    <div className="alert alert-info">
                        Duration: {selectedPlan.durationMonths} months | Fees: ₹{selectedPlan.fees}
                    </div>
                }

                <label className="form-label">Start date (leave empty for today)</label>
                <input type="date" className="form-control mb-3" value={startDate}
                    onChange={(e) => setStartDate(e.target.value)} />

                <button type="submit" className="btn btn-success me-2">Save</button>
                <button type="button" className="btn btn-secondary"
                    onClick={() => navigateTo("/admin/manage-membership")}>Cancel</button>
            </form>
        </div>
    )
}