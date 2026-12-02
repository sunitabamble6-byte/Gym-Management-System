import { useContext, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

// must match the path of ManageAttendance in your routes file
const ATTENDANCE_PATH = "/admin/manage-attendance"

// today's date as yyyy-MM-dd in LOCAL time (toISOString() would shift the date)
function today() {
    let d = new Date()
    let month = String(d.getMonth() + 1).padStart(2, "0")
    let day = String(d.getDate()).padStart(2, "0")
    return `${d.getFullYear()}-${month}-${day}`
}

export default function AddAttendance() {

    let { register, handleSubmit, formState } = useForm({
        defaultValues: {
            member: "",
            attendanceDate: today(),
            checkInTime: "",
            checkOutTime: "",
            status: "PRESENT"
        }
    })
    let { userData } = useContext(LoggedInUserContext)
    let navigateTo = useNavigate()

    let [members, setMembers] = useState([])

    async function getMembers() {

        try {
            let response = await fetch(
                "http://localhost:8080/api/v1/admin/members",
                {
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

    useEffect(() => {
        if (userData?.jwtToken) {
            getMembers()
        }
    }, [userData?.jwtToken])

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
                "http://localhost:8080/api/v1/admin/attendance",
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
                navigateTo(ATTENDANCE_PATH)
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

    return (
        <div className="container mt-4" style={{ maxWidth: "600px" }}>
            <h3 className="mb-4">Mark Attendance</h3>

            <form onSubmit={handleSubmit(collectFormData)}>

                <div className="mb-3">
                    <label className="form-label">Member</label>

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

                    {members.length === 0 && (
                        <p className="text-danger">No members available.</p>
                    )}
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
                    Save attendance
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