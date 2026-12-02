import { useContext, useEffect, useState } from "react"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function MemberAttendance() {

    let { userData } = useContext(LoggedInUserContext)

    let [attendances, setAttendances] = useState([])

    // ---------- my attendance : GET /api/v1/member/my-attendance ----------
    async function getAttendances() {

        try {
            let response = await fetch(
                "http://localhost:8080/api/v1/member/my-attendance?sortDirection=desc",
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
    }, [userData?.jwtToken])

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

            <h2 className="text-center fw-bold mb-4">My Attendance</h2>

            {/* stat cards */}
            <div className="row justify-content-center mb-4">
                <div className="col-md-3">
                    <div className="card text-white bg-primary text-center p-3">
                        <h6>Total Days</h6>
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

            {/* table (view only) */}
            <table className="table table-bordered table-striped table-hover">
                <thead className="table-dark" style={{ "--bs-table-bg": "#16244F" }}>
                    <tr>
                        <th>Date</th>
                        <th>Check-in</th>
                        <th>Check-out</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {
                        attendances.length === 0 ?
                            <tr>
                                <td colSpan="4" className="text-center">No attendance found</td>
                            </tr>
                            :
                            attendances.map((a) =>
                                <tr key={a.id}>
                                    <td>{a.attendanceDate}</td>
                                    <td>{a.checkInTime || "-"}</td>
                                    <td>{a.checkOutTime || "-"}</td>
                                    <td>
                                        <span className={badgeClass(a.status)}>
                                            {a.status}
                                        </span>
                                    </td>
                                </tr>
                            )
                    }
                </tbody>
            </table>
        </div>
    )
}