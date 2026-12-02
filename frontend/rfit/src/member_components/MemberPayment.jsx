import { useContext, useEffect, useState } from "react"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function MemberPayment() {
    let { userData } = useContext(LoggedInUserContext)

    let [memberships, setMemberships] = useState([])
    let [payments, setPayments] = useState([])

    useEffect(() => { getMemberships(); getPayments() }, [])

    // my memberships : GET /api/v1/member/my-membership
    async function getMemberships()
    {
        let response = await fetch("http://localhost:8080/api/v1/member/my-membership",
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

    // my payment history : GET /api/v1/member/payments
    async function getPayments()
    {
        let response = await fetch("http://localhost:8080/api/v1/member/payments",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setPayments(responseObject.data)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    // load the razorpay checkout script only when it is needed
    function loadRazorpay()
    {
        return new Promise((resolve) =>
        {
            if (window.Razorpay)
            {
                resolve(true)
                return
            }
            let script = document.createElement("script")
            script.src = "https://checkout.razorpay.com/v1/checkout.js"
            script.onload = () => resolve(true)
            script.onerror = () => resolve(false)
            document.body.appendChild(script)
        })
    }

    async function payNow(membershipId)
    {
        let loaded = await loadRazorpay()
        if (!loaded)
        {
            toast.error("Could not load the payment window. Check your internet.")
            return
        }

        // step 1: ask our backend to create the order
        let orderResponse = await fetch("http://localhost:8080/api/v1/member/payments/create-order",
            {
                method: "post",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${userData.jwtToken}`
                },
                body: JSON.stringify({ membershipId })
            })
        let orderObject = await orderResponse.json()
        if (!orderResponse.ok)
        {
            toast.error(orderObject.message)
            return
        }
        let order = orderObject.data

        // step 2: open the razorpay payment window
        let options = {
            key: order.keyId,
            amount: order.amount,
            currency: order.currency,
            order_id: order.orderId,
            name: "Rfit",
            description: "Gym membership fees",
            prefill: {
                name: order.memberName,
                email: order.email,
                contact: order.phone
            },
            handler: function (result)
            {
                verifyPayment(result)
            }
        }
        let razorpay = new window.Razorpay(options)
        razorpay.on("payment.failed", function (failure)
        {
            toast.error(failure.error.description)
            getPayments()
        })
        razorpay.open()
    }

    // step 3: after the payment, our backend checks the razorpay signature
    async function verifyPayment(result)
    {
        let response = await fetch("http://localhost:8080/api/v1/member/payments/verify",
            {
                method: "post",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${userData.jwtToken}`
                },
                body: JSON.stringify({
                    razorpayOrderId: result.razorpay_order_id,
                    razorpayPaymentId: result.razorpay_payment_id,
                    razorpaySignature: result.razorpay_signature
                })
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            toast.success(responseObject.message)
        }
        else
        {
            toast.error(responseObject.message)
        }
        getPayments()
    }

    function badgeClass(s)
    {
        if (s == "SUCCESS") return "badge bg-success"
        if (s == "PENDING") return "badge bg-warning text-dark"
        return "badge bg-danger"
    }

    // memberships that do not have a successful payment yet
    let unpaidMemberships = memberships.filter((m) =>
        !payments.some((p) => p.membership?.id == m.id && p.paymentStatus == "SUCCESS"))

    // newest payment first
    let sortedPayments = [...payments].sort((a, b) => b.id - a.id)

    return (
        <div className="container mt-4">
            <h1 className="text-center mb-4">My Payments</h1>

            {/* fees to pay */}
            <h4>Fees to pay</h4>
            <div className="table-responsive mb-4">
                <table className="table table-bordered table-striped align-middle">
                    <thead className="table-dark" style={{ "--bs-table-bg": "#16244F" }}>
                        <tr>
                            <th>Plan</th>
                            <th>Fees</th>
                            <th>Start date</th>
                            <th>End date</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            unpaidMemberships.length == 0 ?
                                <tr>
                                    <td colSpan="5" className="text-center">No pending fees</td>
                                </tr>
                                :
                                unpaidMemberships.map((m) =>
                                    <tr key={m.id}>
                                        <td>{m.plan?.planName}</td>
                                        <td>₹{m.plan?.fees}</td>
                                        <td>{m.startDate}</td>
                                        <td>{m.endDate}</td>
                                        <td>
                                            <button className="btn btn-sm btn-success"
                                                onClick={() => payNow(m.id)}>
                                                Pay now
                                            </button>
                                        </td>
                                    </tr>
                                )
                        }
                    </tbody>
                </table>
            </div>

            {/* payment history */}
            <h4>Payment history</h4>
            <div className="table-responsive">
                <table className="table table-bordered table-striped align-middle">
                    <thead className="table-dark" style={{ "--bs-table-bg": "#16244F" }}>
                        <tr>
                            <th>Date</th>
                            <th>Plan</th>
                            <th>Amount</th>
                            <th>Method</th>
                            <th>Status</th>
                            <th>Transaction ID</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            sortedPayments.length == 0 ?
                                <tr>
                                    <td colSpan="6" className="text-center">No payments found</td>
                                </tr>
                                :
                                sortedPayments.map((p) =>
                                    <tr key={p.id}>
                                        <td>{p.paymentDate}</td>
                                        <td>{p.membership?.plan?.planName ?? "-"}</td>
                                        <td>₹{p.amount}</td>
                                        <td>{p.paymentMethod}</td>
                                        <td>
                                            <span className={badgeClass(p.paymentStatus)}>
                                                {p.paymentStatus}
                                            </span>
                                        </td>
                                        <td>{p.transactionId ?? "-"}</td>
                                    </tr>
                                )
                        }
                    </tbody>
                </table>
            </div>
        </div>
    )
}