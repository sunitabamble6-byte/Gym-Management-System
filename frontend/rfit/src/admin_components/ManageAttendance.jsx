import { useContext, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function ManageAttendance() {

    let { userData } = useContext(LoggedInUserContext)
    let navigateTo = useNavigate()

    let [attendances, setAttendances] = useState([])

    // search / filter / sort values
    let [memberName, setMemberName] = useState("")
    let [status, setStatus] = useState("")
    let [fromDate, setFromDate] = useState("")
    let [toDate, setToDate] = useState("")
    let [sortDirection, setSortDirection] = useState("desc")

    async function getAttendances() {

        try {
            // build the query string, skip empty values
            let params = new URLSearchParams()
            if (memberName.trim()) params.append("memberName", memberName.trim())
            if (status) params.append("status", status)
            if (fromDate) params.append("fromDate", fromDate)
            if (toDate) params.append("toDate", toDate)
            if (sortDirection) params.append("sortDirection", sortDirection)

            let response = await fetch(
                `http://localhost:8080/api/v1/admin/attendance?${params.toString()}`,
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${userData?.jwtToken}`
                    }
                }
            )

            let responseObject = await response.json()

            if (response.ok) {
                setAttendances(
                    Array.isArray(responseObject.data) ? responseObject.data : []
                )
            }
            else {
                toast.error(responseObject.message || "Failed to load attendance")
                setAttendances([])
            }
        }
        catch (error) {
            console.log(error)
            toast.error("Unable to connect to the server")
        }
    }

    useEffect(() => {
        // wait until the token is available
        if (userData?.jwtToken) {
            getAttendances()
        }
    }, [userData?.jwtToken, memberName, status, fromDate, toDate, sortDirection])

    async function deleteAttendance(id) {

        if (!window.confirm("Delete this attendance record?")) {
            return
        }

        try {
            let response = await fetch(
                `http://localhost:8080/api/v1/admin/attendance/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${userData?.jwtToken}`
                    }
                }
            )

            let responseObject = await response.json()

            if (response.ok) {
                toast.success(responseObject.message || "Attendance deleted")
                getAttendances()
            }
            else {
                toast.error(responseObject.message || "Failed to delete attendance")
            }
        }
        catch (error) {
            console.log(error)
            toast.error("Unable to connect to the server")
        }
    }

    function clearFilters() {
        setMemberName("")
        setStatus("")
        setFromDate("")
        setToDate("")
        setSortDirection("desc")
    }

    // stat cards (counted from the loaded list)
    let totalCount = attendances.length
    let presentCount = attendances.filter((a) => a.status === "PRESENT").length
    let absentCount = attendances.filter((a) => a.status === "ABSENT").length

    function badgeClass(s) {
        if (s === "PRESENT") return "badge bg-success"
        if (s === "ABSENT") return "badge bg-danger"
        return "badge bg-secondary"
    }

    return (
        <div className="container mt-4">

            <h1 className="text-center mb-4">Attendance Management</h1>

            {/* stat cards */}
            <div className="row g-3 mb-4 text-center">
                <div className="col-4">
                    <div className="card text-white bg-primary p-3">
                        <h6>Total Records</h6>
                        <h3>{totalCount}</h3>
                    </div>
                </div>
                <div className="col-4">
                    <div className="card text-white bg-success p-3">
                        <h6>Present</h6>
                        <h3>{presentCount}</h3>
                    </div>
                </div>
                <div className="col-4">
                    <div className="card text-white bg-danger p-3">
                        <h6>Absent</h6>
                        <h3>{absentCount}</h3>
                    </div>
                </div>
            </div>

            {/* search / filter / sort */}
            <div className="row g-2 mb-3">
                <div className="col-md-3">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search by member name"
                        value={memberName}
                        onChange={(e) => setMemberName(e.target.value)}
                    />
                </div>

                <div className="col-md-2">
                    <select
                        className="form-select"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="">All status</option>
                        <option value="PRESENT">Present</option>
                        <option value="ABSENT">Absent</option>
                    </select>
                </div>

                <div className="col-md-2">
                    <input
                        type="date"
                        className="form-control"
                        value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                        title="From date"
                    />
                </div>

                <div className="col-md-2">
                    <input
                        type="date"
                        className="form-control"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                        title="To date"
                    />
                </div>

                <div className="col-md-2">
                    <select
                        className="form-select"
                        value={sortDirection}
                        onChange={(e) => setSortDirection(e.target.value)}
                    >
                        <option value="desc">Newest first</option>
                        <option value="asc">Oldest first</option>
                    </select>
                </div>

                <div className="col-md-1 d-grid">
                    <button className="btn btn-outline-secondary" onClick={clearFilters}>
                        Clear
                    </button>
                </div>
            </div>

            <div className="d-flex justify-content-end mb-3">
                <button
                    className="btn btn-primary"
                    onClick={() => navigateTo("/admin/add-attendance")}
                >
                    + Mark attendance
                </button>
            </div>

            {/* table */}
            <div className="table-responsive">
                <table className="table table-bordered table-striped table-hover align-middle">
                       <thead className="table-dark" style={{ "--bs-table-bg": "#16244F" }}>
                        <tr>
                            <th>ID</th>
                            <th>Member</th>
                            <th>Date</th>
                            <th>Check-in</th>
                            <th>Check-out</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            attendances.length === 0 ?
                                <tr>
                                    <td colSpan="7" className="text-center">No attendance found</td>
                                </tr>
                                :
                                attendances.map((a) =>
                                    <tr key={a.id}>
                                        <td>{a.id}</td>
                                        <td>{a.member?.name || "-"}</td>
                                        <td>{a.attendanceDate}</td>
                                        <td>{a.checkInTime?.slice(0, 5) || "-"}</td>
                                        <td>{a.checkOutTime?.slice(0, 5) || "-"}</td>
                                        <td>
                                            <span className={badgeClass(a.status)}>
                                                {a.status}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="btn btn-sm btn-warning me-2"
                                                onClick={() => navigateTo(`/admin/update-attendance/${a.id}`)}
                                            >
                                                Update
                                            </button>
                                            <button
                                                className="btn btn-sm btn-danger"
                                                onClick={() => deleteAttendance(a.id)}
                                            >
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