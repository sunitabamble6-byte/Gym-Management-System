import { useContext, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function AddPayment() {
    let { userData } = useContext(LoggedInUserContext)
    let navigateTo = useNavigate()

    let [memberships, setMemberships] = useState([])
    let [payments, setPayments] = useState([])

    let [membershipId, setMembershipId] = useState("")
    let [method, setMethod] = useState("")
    let [amount, setAmount] = useState("")

    useEffect(() => { getMemberships(); getPayments() }, [])

    async function getMemberships()
    {
        let response = await fetch("http://localhost:8080/api/v1/admin/membership",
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

    async function getPayments()
    {
        let response = await fetch("http://localhost:8080/api/v1/admin/payments",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setPayments(responseObject.data)
        }
    }

    // when a membership is selected, fill the amount with the plan fees
    function selectMembership(id)
    {
        setMembershipId(id)
        let selected = memberships.find((m) => m.id == id)
        setAmount(selected ? selected.plan?.fees : "")
    }

    async function addPayment(e)
    {
        e.preventDefault()
        let body = {
            membership: { id: membershipId },
            paymentMethod: method,
            amount: amount
        }

        let response = await fetch("http://localhost:8080/api/v1/admin/payments",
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
            navigateTo("/admin/manage-payment")
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    // show only memberships that are not paid yet
    let unpaidMemberships = memberships.filter((m) =>
        !payments.some((p) => p.membership?.id == m.id && p.paymentStatus == "SUCCESS"))

    return (
        <div className="container mt-4 w-50">
            <h1 className="text-center mb-4">Add Payment</h1>

            <form onSubmit={addPayment}>
                <label className="form-label">Membership</label>
                <select className="form-select mb-3" value={membershipId} required
                    onChange={(e) => selectMembership(e.target.value)}>
                    <option value="">Select membership</option>
                    {unpaidMemberships.map((m) =>
                        <option key={m.id} value={m.id}>
                            {m.member?.name} - {m.plan?.planName} (₹{m.plan?.fees})
                        </option>
                    )}
                </select>

                <label className="form-label">Payment method</label>
                <select className="form-select mb-3" value={method} required
                    onChange={(e) => setMethod(e.target.value)}>
                    <option value="">Select method</option>
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="CARD">Card</option>
                </select>

                <label className="form-label">Amount (₹)</label>
                <input type="number" className="form-control mb-3" value={amount} required min="1"
                    onChange={(e) => setAmount(e.target.value)} />

                <button type="submit" className="btn btn-success me-2">Save</button>
                <button type="button" className="btn btn-secondary"
                    onClick={() => navigateTo("/admin/manage-payment")}>Cancel</button>
            </form>
        </div>
    )
}