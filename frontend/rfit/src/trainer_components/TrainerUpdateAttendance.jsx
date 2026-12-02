import { useContext, useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useForm } from "react-hook-form"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

// must match the path of MemberAttendanceView in your routes file
const ATTENDANCE_PATH = "/trainer/member-attendance"

// today's date as yyyy-MM-dd in LOCAL time (toISOString() would shift the date)
function today() {
    let d = new Date()
    let month = String(d.getMonth() + 1).padStart(2, "0")
    let day = String(d.getDate()).padStart(2, "0")
    return `${d.getFullYear()}-${month}-${day}`
}

export default function TrainerUpdateAttendance() {

    let { register, handleSubmit, formState, reset } = useForm()
    let { userData } = useContext(LoggedInUserContext)
    let urlParams = useParams()
    let navigateTo = useNavigate()

    let [attendance, setAttendance] = useState(null)

    async function getAttendance() {

        // route must be /trainer/update-attendance/:attendanceId
        if (!urlParams.attendanceId) {
            toast.error("Attendance ID is missing. Check your route.")
            return
        }

        try {
            let response = await fetch(
                `http://localhost:8080/api/v1/trainer/attendance/${urlParams.attendanceId}`,
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${userData?.jwtToken}`
                    }
                }
            )

            let responseObject = await response.json()

            if (response.ok) {
                setAttendance(responseObject.data)
            }
            else {
                toast.error(responseObject.message || "Failed to load attendance")
                navigateTo(ATTENDANCE_PATH)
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
            getAttendance()
        }
    }, [urlParams.attendanceId, userData?.jwtToken])

    // fill the form once the record is loaded
    useEffect(() => {
        if (attendance) {
            reset({
                attendanceDate: attendance.attendanceDate || "",
                // time input needs HH:mm
                checkInTime: attendance.checkInTime ? attendance.checkInTime.slice(0, 5) : "",
                checkOutTime: attendance.checkOutTime ? attendance.checkOutTime.slice(0, 5) : "",
                status: attendance.status || "PRESENT"
            })
        }
    }, [attendance])

    async function collectFormData(formData) {

        try {
            let body = {
                attendanceDate: formData.attendanceDate,
                checkInTime: formData.checkInTime || null,
                checkOutTime: formData.checkOutTime || null,
                status: formData.status
            }

            let response = await fetch(
                `http://localhost:8080/api/v1/trainer/attendance/${urlParams.attendanceId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${userData?.jwtToken}`
                    },
                    body: JSON.stringify(body)
                }
            )

            let responseObject = await response.json()

            if (response.ok) {
                toast.success(responseObject.message || "Attendance updated successfully")
                navigateTo(ATTENDANCE_PATH)
            }
            else {
                toast.error(responseObject.message || "Failed to update attendance")
            }
        }
        catch (error) {
            console.log(error)
            toast.error("Unable to connect to the server")
        }
    }

    return (
        <div className="container mt-4" style={{ maxWidth: "600px" }}>
            <h3 className="mb-4">Update Attendance</h3>

            <form onSubmit={handleSubmit(collectFormData)}>

                <div className="mb-3">
                    <label className="form-label">Member</label>
                    <input
                        type="text"
                        className="form-control"
                        value={attendance?.member?.name || ""}
                        disabled
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label">Date</label>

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

                <div className="row">
                    <div className="col-6 mb-3">
                        <label className="form-label">Check-in time</label>
                        <input
                            type="time"
                            className="form-control"
                            {...register("checkInTime")}
                        />
                    </div>

                    <div className="col-6 mb-3">
                        <label className="form-label">Check-out time</label>
                        <input
                            type="time"
                            className="form-control"
                            {...register("checkOutTime")}
                        />
                    </div>
                </div>

                <div className="mb-3">
                    <label className="form-label">Status</label>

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

                <button type="submit" className="btn btn-primary me-2">
                    Update attendance
                </button>

                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => navigateTo(ATTENDANCE_PATH)}
                >
                    Cancel
                </button>

            </form>
        </div>
    )
}