import { useContext, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function ManagePayment() {
    let { userData } = useContext(LoggedInUserContext)
    let navigateTo = useNavigate()

    let [payments, setPayments] = useState([])
    let [allPayments, setAllPayments] = useState([]) // only for stat cards

    //filter logic
    let [memberName, setMemberName] = useState(null)
    let [status, setStatus] = useState(null)
    let [method, setMethod] = useState(null)
    let [sortField, setSortField] = useState(null)         // paymentDate / amount
    let [sortDirection, setSortDirection] = useState(null) // asc / desc

    useEffect(() => { filterPayments(memberName, status, method, sortField, sortDirection) },
        [memberName, status, method, sortField, sortDirection])

    useEffect(() => { getAllPayments() }, [])

    // all payments (for the cards)
    async function getAllPayments()
    {
        let response = await fetch("http://localhost:8080/api/v1/admin/payments",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setAllPayments(responseObject.data)
        }
    }

    // filtered payments (for table)
    async function filterPayments(memberName, status, method, sortField, sortDirection)
    {
        let BaseURL = "http://localhost:8080/api/v1/admin/payments?"
        let urlParams = new URLSearchParams()

        if (memberName)
        {
            urlParams.append("memberName", memberName)
        }
        if (status && status != "all")
        {
            urlParams.append("status", status)
        }
        if (method && method != "all")
        {
            urlParams.append("method", method)
        }
        if (sortField && sortField != "all" && sortDirection && sortDirection != "all")
        {
            urlParams.append("sortField", sortField)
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
            setPayments(responseObject.data)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    async function deletePayment(id)
    {
        if (!window.confirm("Delete this payment record?"))
        {
            return
        }
        let response = await fetch(`http://localhost:8080/api/v1/admin/payments/${id}`,
            {
                method: "delete",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            toast.success(responseObject.message)
            getAllPayments()
            filterPayments(memberName, status, method, sortField, sortDirection)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    function badgeClass(s)
    {
        if (s == "SUCCESS") return "badge bg-success"
        if (s == "PENDING") return "badge bg-warning text-dark"
        return "badge bg-danger"
    }

    let totalCount = allPayments.length
    let collected = allPayments
        .filter((p) => p.paymentStatus == "SUCCESS")
        .reduce((sum, p) => sum + p.amount, 0)
    let pendingCount = allPayments.filter((p) => p.paymentStatus == "PENDING").length
    let failedCount = allPayments.filter((p) => p.paymentStatus == "FAILED").length

    function clearFilters() {
    setMemberName("");
    setStatus("all");
    setMethod("all");
    setSortField("all");
    setSortDirection("all");
}

    return (
        <div className="container mt-4">
            <h1 className="text-center mb-4">Payment Management</h1>

            {/* payment stat cards */}
            <div className='row w-75 ms-auto me-auto mb-4 text-center'>
                <div className='col-3'>
                    <div className='card bg-primary text-light p-3'>
                        <h6>Total Payments</h6>
                        <h3>{totalCount}</h3>
                    </div>
                </div>
                <div className='col-3'>
                    <div className='card bg-success text-light p-3'>
                        <h6>Collected</h6>
                        <h3>₹{collected}</h3>
                    </div>
                </div>
                <div className='col-3'>
                    <div className='card bg-warning p-3'>
                        <h6>Pending</h6>
                        <h3>{pendingCount}</h3>
                    </div>
                </div>
                <div className='col-3'>
                    <div className='card bg-danger text-light p-3'>
                        <h6>Failed</h6>
                        <h3>{failedCount}</h3>
                    </div>
                </div>
            </div>

            {/* search / filter / sort */}
            <div className="row g-2 mb-3">
                <div className="col-md-3">
                    <input type="text" className="form-control" placeholder="Search by member name"
                        onChange={(e) => setMemberName(e.target.value)} />
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setStatus(e.target.value)}>
                        <option value="all">All status</option>
                        <option value="SUCCESS">Success</option>
                        <option value="PENDING">Pending</option>
                        <option value="FAILED">Failed</option>
                    </select>
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setMethod(e.target.value)}>
                        <option value="all">All methods</option>
                        <option value="CASH">Cash</option>
                        <option value="UPI">UPI</option>
                        <option value="CARD">Card</option>
                        <option value="ONLINE">Online</option>
                    </select>
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setSortField(e.target.value)}>
                        <option value="all">Sort by</option>
                        <option value="paymentDate">Date</option>
                        <option value="amount">Amount</option>
                    </select>
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setSortDirection(e.target.value)}>
                        <option value="all">Direction</option>
                        <option value="asc">Low to high</option>
                        <option value="desc">High to low</option>
                    </select>
                </div>
                <div className="col-md-1 d-grid">
                    <button className="btn btn-outline-secondary" onClick={clearFilters}>
                       Clear
                    </button>
                </div>
                </div>

            <div className="text-end mb-3">
                <button className="btn btn-primary" onClick={() => navigateTo("/admin/add-payment")}>
                    + Add Payment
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
                            <th>Amount</th>
                            <th>Date</th>
                            <th>Method</th>
                            <th>Status</th>
                            <th>Transaction ID</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            payments.length == 0 ?
                                <tr>
                                    <td colSpan="9" className="text-center">No payments found</td>
                                </tr>
                                :
                                payments.map((p) =>
                                    <tr key={p.id}>
                                        <td>{p.id}</td>
                                        <td>{p.member?.name}</td>
                                        <td>{p.membership?.plan?.planName ?? "-"}</td>
                                        <td>₹{p.amount}</td>
                                        <td>{p.paymentDate}</td>
                                        <td>{p.paymentMethod}</td>
                                        <td>
                                            <span className={badgeClass(p.paymentStatus)}>
                                                {p.paymentStatus}
                                            </span>
                                        </td>
                                        <td>{p.transactionId ?? "-"}</td>
                                        <td>
                                            <button className="btn btn-sm btn-danger"
                                                onClick={() => deletePayment(p.id)}>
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