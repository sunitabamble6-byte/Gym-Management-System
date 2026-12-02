import { useContext, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

// today's date as yyyy-MM-dd in LOCAL time (toISOString() would shift the date)
function today() {
    let d = new Date()
    let month = String(d.getMonth() + 1).padStart(2, "0")
    let day = String(d.getDate()).padStart(2, "0")
    return `${d.getFullYear()}-${month}-${day}`
}

export default function MemberAttendanceView() {

    let { userData } = useContext(LoggedInUserContext)

    let { register, handleSubmit, reset, formState } = useForm({
        defaultValues: {
            member: "",
            attendanceDate: today(),
            checkInTime: "",
            checkOutTime: "",
            status: "PRESENT"
        }
    })
    let navigateTo = useNavigate()

    let [members, setMembers] = useState([])
    let [attendances, setAttendances] = useState([])

    // search / filter / sort values
    let [memberName, setMemberName] = useState("")
    let [memberId, setMemberId] = useState("")
    let [status, setStatus] = useState("")
    let [fromDate, setFromDate] = useState("")
    let [toDate, setToDate] = useState("")
    let [sortDirection, setSortDirection] = useState("desc")

    // ---------- my assigned members : GET /api/v1/trainer/members ----------
    async function getMembers() {

        try {
            let response = await fetch(
                "http://localhost:8080/api/v1/trainer/members",
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${userData?.jwtToken}`
                    }
                }
            )

            let responseObject = await response.json()

            if (response.ok) {
                setMembers(
                    Array.isArray(responseObject.data) ? responseObject.data : []
                )
            }
            else {
                toast.error(responseObject.message || "Failed to load members")
            }
        }
        catch (error) {
            console.log(error)
            toast.error("Unable to connect to the server")
        }
    }

    // ---------- attendance list : GET /api/v1/trainer/attendance ----------
    async function getAttendances() {

        try {
            // build the query string, skip empty values
            let params = new URLSearchParams()
            if (memberName.trim()) params.append("memberName", memberName.trim())
            if (memberId) params.append("memberId", memberId)
            if (status) params.append("status", status)
            if (fromDate) params.append("fromDate", fromDate)
            if (toDate) params.append("toDate", toDate)
            if (sortDirection) params.append("sortDirection", sortDirection)

            let response = await fetch(
                `http://localhost:8080/api/v1/trainer/attendance?${params.toString()}`,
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
            getMembers()
        }
    }, [userData?.jwtToken])

    useEffect(() => {
        if (userData?.jwtToken) {
            getAttendances()
        }
    }, [userData?.jwtToken, memberName, memberId, status, fromDate, toDate, sortDirection])

    // ---------- mark attendance : POST /api/v1/trainer/attendance ----------
    async function collectFormData(formData) {

        try {
            let body = {
                member: { id: Number(formData.member) },
                attendanceDate: formData.attendanceDate,
                // empty time -> null
                checkInTime: formData.checkInTime || null,
                checkOutTime: formData.checkOutTime || null,
                status: formData.status
            }

            let response = await fetch(
                "http://localhost:8080/api/v1/trainer/attendance",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${userData?.jwtToken}`
                    },
                    body: JSON.stringify(body)
                }
            )

            let responseObject = await response.json()

            if (response.ok) {
                toast.success(responseObject.message || "Attendance marked successfully")
                reset({ member: "", attendanceDate: today(), checkInTime: "", checkOutTime: "", status: "PRESENT" })
                getAttendances()
            }
            else {
                toast.error(responseObject.message || "Failed to mark attendance")
            }
        }
        catch (error) {
            console.log(error)
            toast.error("Unable to connect to the server")
        }
    }

    // ---------- delete a record : DELETE /api/v1/trainer/attendance/{id} ----------
    async function deleteAttendance(id) {

        if (!window.confirm("Delete this attendance record?")) {
            return
        }

        try {
            let response = await fetch(
                `http://localhost:8080/api/v1/trainer/attendance/${id}`,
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
        setMemberId("")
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

            <h2 className="text-center fw-bold mb-4">Member Attendance</h2>

            {/* mark attendance */}
            <div className="card shadow-sm mb-4">
                <div className="card-body">
                    <h5 className="mb-3">Mark attendance</h5>

                    <form onSubmit={handleSubmit(collectFormData)}>
                        <div className="row g-2">

                            <div className="col-md-3">
                                <select
                                    className="form-select"
                                    {...register("member", {
                                        required: "Please select a member"
                                    })}
                                >
                                    <option value="">Select member</option>

                                    {members.map((m) => (
                                        <option key={m.id} value={m.id}>
                                            {m.name} - {m.phone}
                                        </option>
                                    ))}
                                </select>
                                <p className="text-danger">
                                    {formState.errors.member?.message}
                                </p>
                            </div>

                            <div className="col-md-2">
                                <input
                                    type="date"
                                    className="form-control"
                                    max={today()}
                                    {...register("attendanceDate", {
                                        required: "Date is required"
                                    })}
                                />
                                <p className="text-danger">
                                    {formState.errors.attendanceDate?.message}
                                </p>
                            </div>

                            <div className="col-md-2">
                                <input
                                    type="time"
                                    className="form-control"
                                    title="Check-in time"
                                    {...register("checkInTime")}
                                />
                            </div>

                            <div className="col-md-2">
                                <input
                                    type="time"
                                    className="form-control"
                                    title="Check-out time"
                                    {...register("checkOutTime")}
                                />
                            </div>

                            <div className="col-md-2">
                                <select
                                    className="form-select"
                                    {...register("status", {
                                        required: "Status is required"
                                    })}
                                >
                                    <option value="PRESENT">Present</option>
                                    <option value="ABSENT">Absent</option>
                                </select>
                                <p className="text-danger">
                                    {formState.errors.status?.message}
                                </p>
                            </div>

                            <div className="col-md-1">
                                <button type="submit" className="btn btn-primary w-100">
                                    Save
                                </button>
                            </div>
                        </div>

                        {members.length === 0 && (
                            <p className="text-danger mb-0">No members assigned to you.</p>
                        )}
                    </form>
                </div>
            </div>

            {/* stat cards */}
            <div className="row justify-content-center mb-4">
                <div className="col-md-3">
                    <div className="card text-white bg-primary text-center p-3">
                        <h6>Total Records</h6>
                        <h3>{totalCount}</h3>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-white bg-success text-center p-3">
                        <h6>Present</h6>
                        <h3>{presentCount}</h3>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-white bg-danger text-center p-3">
                        <h6>Absent</h6>
                        <h3>{absentCount}</h3>
                    </div>
                </div>
            </div>

            {/* search / filter / sort */}
            <div className="row g-2 mb-3">
                <div className="col-md-2">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search by name"
                        value={memberName}
                        onChange={(e) => setMemberName(e.target.value)}
                    />
                </div>

                <div className="col-md-2">
                    <select
                        className="form-select"
                        value={memberId}
                        onChange={(e) => setMemberId(e.target.value)}
                    >
                        <option value="">All members</option>
                        {members.map((m) => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                    </select>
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

                <div className="col-md-1">
                    <select
                        className="form-select"
                        value={sortDirection}
                        onChange={(e) => setSortDirection(e.target.value)}
                    >
                        <option value="desc">Newest</option>
                        <option value="asc">Oldest</option>
                    </select>
                </div>

                <div className="col-md-1">
                    <button className="btn btn-outline-secondary w-100" onClick={clearFilters}>
                        Clear
                    </button>
                </div>
            </div>

            {/* table */}
            <table className="table table-bordered table-striped table-hover">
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
                                    <td>{a.checkInTime || "-"}</td>
                                    <td>{a.checkOutTime || "-"}</td>
                                    <td>
                                        <span className={badgeClass(a.status)}>
                                            {a.status}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            className="btn btn-sm btn-warning me-3"
                                            onClick={() => navigateTo(`/trainer/update-attendance/${a.id}`)}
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
    )
}