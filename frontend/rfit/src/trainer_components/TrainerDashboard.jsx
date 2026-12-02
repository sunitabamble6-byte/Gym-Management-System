import React from 'react'
import TrainerNavbar from './TrainerNavbar'
import { Outlet } from 'react-router-dom'

export default function TrainerDashboard() {
  return (
    <div>
      <TrainerNavbar/>
      <Outlet/>
    </div>
  )
}
