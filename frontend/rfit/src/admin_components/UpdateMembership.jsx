import { useContext, useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useForm } from "react-hook-form"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function UpdateMembership() {

    let { register, handleSubmit, formState, reset } = useForm()
    let { userData } = useContext(LoggedInUserContext)
    let urlParams = useParams()
    let navigateTo = useNavigate()

    let [plans, setPlans] = useState([])
    let [membership, setMembership] = useState(null)

    async function getPlansAndMembership() {

        // Check membership ID
        if (!urlParams.membershipId) {
            toast.error("Membership ID is missing. Check your route.")
            return
        }

        try {
            // 1. Fetch membership plans (FIXED URL: /admin/plans)
            let planResponse = await fetch(
                "http://localhost:8080/api/v1/admin/plans",
                {
                    headers: {
                        "Authorization": `Bearer ${userData?.jwtToken}`
                    }
                }
            )

            let planResponseObject = await planResponse.json()

            if (planResponse.ok) {
                setPlans(
                    Array.isArray(planResponseObject.data)
                        ? planResponseObject.data
                        : []
                )
            }
            else {
                toast.error(
                    planResponseObject.message || "Failed to load membership plans"
                )
                setPlans([])
            }

            // 2. Fetch existing membership
            let response = await fetch(
                `http://localhost:8080/api/v1/admin/membership/${urlParams.membershipId}`,
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${userData?.jwtToken}`
                    }
                }
            )

            let responseObject = await response.json()

            if (response.ok) {
                // only store it here. The form is filled in the effect below,
                // after the plan options have been rendered.
                setMembership(responseObject.data)
            }
            else {
                toast.error(
                    responseObject.message || "Failed to load membership"
                )
                navigateTo("/admin/manage-membership")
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
            getPlansAndMembership()
        }
    }, [urlParams.membershipId, userData?.jwtToken])

    // Fill the form AFTER the plans are in the dropdown,
    // otherwise the old plan cannot be pre-selected.
    useEffect(() => {
        if (membership) {
            reset({
                plan: membership.plan?.id ? String(membership.plan.id) : "",
                startDate: membership.startDate || "",
                status: membership.status || "ACTIVE"
            })
        }
    }, [membership, plans])

    async function collectFormData(formData) {

        try {
            let body = {
                plan: { id: Number(formData.plan) },
                startDate: formData.startDate,
                status: formData.status
            }

            let response = await fetch(
                `http://localhost:8080/api/v1/admin/membership/${urlParams.membershipId}`,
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
                toast.success(
                    responseObject.message || "Membership updated successfully"
                )
                navigateTo("/admin/manage-membership")
            }
            else {
                toast.error(
                    responseObject.message || "Failed to update membership"
                )
            }
        }
        catch (error) {
            console.log(error)
            toast.error("Unable to connect to the server")
        }
    }

    return (
        <div className="container mt-4" style={{ maxWidth: "600px" }}>
            <h3 className="mb-4">Update Membership</h3>

            <form onSubmit={handleSubmit(collectFormData)}>

                <div className="mb-3">
                    <label className="form-label">Member</label>
                    <input
                        type="text"
                        className="form-control"
                        value={membership?.member?.name || ""}
                        disabled
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label">Plan</label>

                    <select
                        className="form-select"
                        {...register("plan", {
                            required: "Please select a plan"
                        })}
                    >
                        <option value="">Select plan</option>

                        {plans.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.planName} - {p.durationMonths} months - ₹{p.fees}
                            </option>
                        ))}
                    </select>

                    <p className="text-danger">
                        {formState.errors.plan?.message}
                    </p>

                    {plans.length === 0 && (
                        <p className="text-danger">
                            No membership plans available. Add a plan first.
                        </p>
                    )}
                </div>

                <div className="mb-3">
                    <label className="form-label">Start date</label>

                    <input
                        type="date"
                        className="form-control"
                        {...register("startDate", {
                            required: "Start date is required"
                        })}
                    />

                    <p className="text-danger">
                        {formState.errors.startDate?.message}
                    </p>

                    <div className="form-text">
                        End date is calculated automatically from the plan duration.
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
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>

                    <p className="text-danger">
                        {formState.errors.status?.message}
                    </p>
                </div>

                <button type="submit" className="btn btn-primary me-2">
                    Update membership
                </button>

                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => navigateTo("/admin/manage-membership")}
                >
                    Cancel
                </button>

            </form>
        </div>
    )
}