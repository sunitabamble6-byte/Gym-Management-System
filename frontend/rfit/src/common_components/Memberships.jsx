 import {  useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import "./gym-pages.css"
import { useEffect } from "react"

let featuresByMonths = {
    1: ["Full gym access", "Cardio and strength zones", "Locker room"],
    3: ["Everything in Monthly", "Assigned trainer", "Workout plan from your trainer"],
    6: ["Everything in Quarterly", "Group classes", "Diet guidance"],
    12: ["Everything in Half Yearly", "Progress review every month", "1 free guest pass a month"],
}

// used for any plan whose duration is not listed above
let defaultFeatures = ["Full gym access", "Assigned trainer", "Workout plan from your trainer"]

function formatPrice(n)
{
    return "₹" + Number(n).toLocaleString("en-IN")
}

function perText(months, fees)
{
    if (months == 1)
    {
        return "1 month"
    }
    return `${months} months, about ${formatPrice(Math.round(fees / months))} a month`
}

export default function Memberships() {
    let navigateTo = useNavigate()

    let [plans, setPlans] = useState([])

    useEffect(() => { getPlans() }, [])

    async function getPlans()
    {
        let response = await fetch("http://localhost:8080/api/v1/get/plans")
        let responseObject = await response.json()
        if (response.ok)
        {
            let list = responseObject.data
                .filter((p) => p.status == "ACTIVE")
                .sort((a, b) => a.durationMonths - b.durationMonths)
            setPlans(list)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    function handleJoin(plan)
    {
        navigateTo("/register", { state: { planId: plan.id, plan: plan.planName } })
    }

    return (
        <div className="rfit-page">
            <section className="rfit-section">
                <h2>Start Your Fitness Journey</h2>
                <div className="rfit-plans">
                    {
                        plans.length == 0 ?
                            <p>No plans available right now</p>
                            :
                            plans.map((plan) =>
                                <article key={plan.id}
                                    className={`rfit-plan ${plan.durationMonths == 12 ? "featured" : ""}`}>
                                    {plan.durationMonths == 12 && <span className="rfit-tag">Best value</span>}
                                    <h3>{plan.planName}</h3>
                                    <p className="rfit-price">{formatPrice(plan.fees)}</p>
                                    <p className="rfit-per">{perText(plan.durationMonths, plan.fees)}</p>
                                    <ul>
                                        {
                                            (featuresByMonths[plan.durationMonths] || defaultFeatures).map((f) =>
                                                <li key={f}>{f}</li>
                                            )
                                        }
                                    </ul>
                                    <button type="button"
                                        className={`rfit-btn ${plan.durationMonths == 12 ? "" : "rfit-btn-outline"}`}
                                        onClick={() => handleJoin(plan)}>
                                        Join {plan.planName.toLowerCase()}
                                    </button>
                                </article>
                            )
                    }
                </div>
            </section>
        </div>
    )
}