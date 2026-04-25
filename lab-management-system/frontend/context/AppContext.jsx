import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import {
  initialActivities,
  initialBorrowRequests,
  initialEquipment,
  initialInventory,
  initialIssueLogs,
  initialLabs,
  initialMaintenanceLogs,
  initialSettings,
} from '../data/seedData'
import { daysBetween } from '../lib/utils'

const AppContext = createContext(null)

const storageKey = 'lims-app-state'

function getInitialState() {
  const raw = localStorage.getItem(storageKey)
  if (raw) return JSON.parse(raw)
  return {
    labs: initialLabs,
    equipment: initialEquipment,
    inventory: initialInventory,
    maintenanceLogs: initialMaintenanceLogs,
    issueLogs: initialIssueLogs,
    borrowRequests: initialBorrowRequests,
    activities: initialActivities,
    settings: initialSettings,
  }
}

export function AppProvider({ children }) {
  const [state, setState] = useState(getInitialState)

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    const interval = setInterval(() => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          lastSyncAt: new Date().toISOString(),
        },
      }))
    }, 15000)
    return () => clearInterval(interval)
  }, [])

  const expenses = useMemo(() => {
    const equipmentExpenses = state.equipment.map((item) => ({
      id: `EXP-P-${item.id}`,
      labId: item.labId,
      equipmentId: item.id,
      type: 'Purchase',
      amount: item.cost,
      date: item.purchaseDate,
    }))
    const maintenanceExpenses = state.maintenanceLogs.map((item) => ({
      id: `EXP-M-${item.id}`,
      labId: item.labId,
      equipmentId: item.equipmentId,
      type: 'Maintenance',
      amount: item.cost,
      date: item.date,
    }))
    return [...equipmentExpenses, ...maintenanceExpenses]
  }, [state.equipment, state.maintenanceLogs])

  const labsWithBudget = useMemo(() => {
    return state.labs.map((lab) => {
      const used = expenses
        .filter((expense) => expense.labId === lab.id)
        .reduce((sum, item) => sum + Number(item.amount || 0), 0)
      return {
        ...lab,
        budgetUsed: used,
        budgetRemaining: lab.allocatedBudget - used,
        budgetUtilization: Math.min(100, Math.round((used / lab.allocatedBudget) * 100)),
      }
    })
  }, [state.labs, expenses])

  const equipmentRisk = useMemo(() => {
    return state.equipment.map((item) => {
      const issueCount = state.issueLogs.filter((log) => log.equipmentId === item.id).length
      const maintenanceCount = state.maintenanceLogs.filter((log) => log.equipmentId === item.id).length
      const ageMonths = Math.max(1, Math.round((new Date() - new Date(item.purchaseDate)) / (1000 * 60 * 60 * 24 * 30)))
      const daysToMaintenance = Math.abs(daysBetween(item.nextMaintenance))
      const riskScore = Math.min(
        100,
        Math.round(ageMonths * 1.1 + issueCount * 9 + maintenanceCount * 12 + Math.max(0, 30 - daysToMaintenance))
      )
      return {
        ...item,
        issueCount,
        maintenanceCount,
        riskScore,
        priority: riskScore >= 75 ? 'Critical' : riskScore >= 55 ? 'High' : riskScore >= 35 ? 'Medium' : 'Low',
      }
    })
  }, [state.equipment, state.issueLogs, state.maintenanceLogs])

  const alerts = useMemo(() => {
    const result = []

    state.inventory.forEach((item) => {
      if (item.quantity <= item.threshold) {
        result.push({
          id: `ALR-INV-${item.id}`,
          severity: item.quantity === 0 ? 'Critical' : 'High',
          title: `Low stock: ${item.name}`,
          description: `${item.id} in ${state.labs.find((lab) => lab.id === item.labId)?.name} is below threshold.`,
          labId: item.labId,
          createdAt: item.updatedAt,
          type: 'Inventory',
        })
      }
      if (item.expiryDate && daysBetween(item.expiryDate) <= 90) {
        result.push({
          id: `ALR-EXP-${item.id}`,
          severity: 'Medium',
          title: `Expiry watch: ${item.name}`,
          description: `${item.id} is approaching expiry on ${item.expiryDate}.`,
          labId: item.labId,
          createdAt: item.updatedAt,
          type: 'Expiry',
        })
      }
    })

    state.issueLogs.forEach((item) => {
      if (!item.actualReturn && daysBetween(item.expectedReturn) < 0) {
        result.push({
          id: `ALR-ISS-${item.id}`,
          severity: 'Critical',
          title: `Overdue return: ${item.equipmentId}`,
          description: `${item.studentName} has crossed expected return date (${item.expectedReturn}).`,
          labId: item.labId,
          createdAt: item.issueDate,
          type: 'Issue',
        })
      }
    })

    equipmentRisk.forEach((item) => {
      if (daysBetween(item.nextMaintenance) <= 14) {
        result.push({
          id: `ALR-MNT-${item.id}`,
          severity: item.priority === 'Critical' ? 'Critical' : 'Medium',
          title: `Maintenance due soon: ${item.name}`,
          description: `${item.id} is due for maintenance by ${item.nextMaintenance}.`,
          labId: item.labId,
          createdAt: item.lastMaintenance,
          type: 'Maintenance',
        })
      }
    })

    labsWithBudget.forEach((lab) => {
      if (lab.budgetUtilization >= 90) {
        result.push({
          id: `ALR-BGT-${lab.id}`,
          severity: lab.budgetUtilization >= 100 ? 'Critical' : 'High',
          title: `Budget nearing limit: ${lab.name}`,
          description: `${lab.budgetUtilization}% of allocated budget has been used.`,
          labId: lab.id,
          createdAt: new Date().toISOString(),
          type: 'Budget',
        })
      }
    })

    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [state.inventory, state.issueLogs, equipmentRisk, labsWithBudget, state.labs])

  const monthlyBorrowing = useMemo(() => {
    const buckets = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar']
    return buckets.map((month) => ({
      month,
      issues: state.issueLogs.filter((log) => new Date(log.issueDate).toLocaleString('en-US', { month: 'short' }) === month).length,
    }))
  }, [state.issueLogs])

  const restockSuggestions = useMemo(() => {
    return state.inventory
      .filter((item) => item.quantity <= item.threshold)
      .map((item) => ({
        ...item,
        recommendedOrder: Math.max(item.threshold * 2 - item.quantity, item.threshold),
      }))
      .sort((a, b) => a.quantity - b.quantity)
  }, [state.inventory])

  const scopedData = (user) => {
    if (!user || user.role === 'Admin' || user.role === 'Auditor') return { labs: labsWithBudget, equipment: state.equipment, inventory: state.inventory, maintenanceLogs: state.maintenanceLogs, issueLogs: state.issueLogs, borrowRequests: state.borrowRequests }
    if (user.role === 'Lab In-Charge') {
      return {
        labs: labsWithBudget.filter((lab) => lab.id === user.labId),
        equipment: state.equipment.filter((item) => item.labId === user.labId),
        inventory: state.inventory.filter((item) => item.labId === user.labId),
        maintenanceLogs: state.maintenanceLogs.filter((item) => item.labId === user.labId),
        issueLogs: state.issueLogs.filter((item) => item.labId === user.labId),
        borrowRequests: state.borrowRequests.filter((item) => state.equipment.find((eq) => eq.id === item.equipmentId)?.labId === user.labId),
      }
    }
    return {
      labs: labsWithBudget,
      equipment: state.equipment.filter((item) => item.status === 'Available' || state.issueLogs.some((log) => log.equipmentId === item.id && log.studentId === user.id)),
      inventory: [],
      maintenanceLogs: state.maintenanceLogs,
      issueLogs: state.issueLogs.filter((item) => item.studentId === user.id),
      borrowRequests: state.borrowRequests.filter((item) => item.studentId === user.id),
    }
  }

  const addActivity = (title, description, type = 'system') => {
    setState((prev) => ({
      ...prev,
      activities: [
        {
          id: `ACT${String(prev.activities.length + 1).padStart(3, '0')}`,
          title,
          description,
          time: 'Just now',
          type,
        },
        ...prev.activities,
      ].slice(0, 12),
    }))
  }

  const validateBudget = (labId, amount, allowOverride = false) => {
    const lab = labsWithBudget.find((item) => item.id === labId)
    if (!lab) return false
    if (allowOverride) return true
    return lab.budgetRemaining >= Number(amount)
  }

  const addInventoryItem = (payload, user) => {
    const required = ['name', 'category', 'quantity', 'threshold', 'unit', 'storageLocation', 'supplier', 'labId']
    const hasEmpty = required.some((field) => payload[field] === '' || payload[field] === undefined || payload[field] === null)
    if (hasEmpty) {
      toast.error('Invalid input')
      return { success: false }
    }
    if (state.settings.semesterLocked && user?.role !== 'Admin') {
      toast.error('Action not allowed')
      return { success: false }
    }
    const nextId = `INV${String(state.inventory.length + 1).padStart(3, '0')}`
    setState((prev) => ({
      ...prev,
      inventory: [
        {
          id: nextId,
          ...payload,
          quantity: Number(payload.quantity),
          threshold: Number(payload.threshold),
          updatedAt: new Date().toISOString(),
        },
        ...prev.inventory,
      ],
    }))
    addActivity('Inventory item added', `${payload.name} was added to inventory.`, 'inventory')
    toast.success('Inventory updated')
    return { success: true }
  }

  const updateInventoryItem = (id, payload, user) => {
    if (state.settings.semesterLocked && user?.role !== 'Admin') {
      toast.error('Action not allowed')
      return { success: false }
    }
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((item) => (item.id === id ? { ...item, ...payload, quantity: Number(payload.quantity), threshold: Number(payload.threshold), updatedAt: new Date().toISOString() } : item)),
    }))
    toast.success('Inventory item saved')
    return { success: true }
  }

  const deleteInventoryItem = (id, user) => {
    if (state.settings.semesterLocked && user?.role !== 'Admin') {
      toast.error('Action not allowed')
      return { success: false }
    }
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((item) => item.id !== id),
    }))
    toast.success('Inventory item removed')
    return { success: true }
  }

  const addEquipment = (payload, user) => {
    const required = ['name', 'category', 'cost', 'purchaseDate', 'labId', 'manufacturer', 'location']
    const hasEmpty = required.some((field) => !payload[field])
    if (hasEmpty) {
      toast.error('Invalid input')
      return { success: false }
    }
    if (state.settings.semesterLocked && user?.role !== 'Admin') {
      toast.error('Action not allowed')
      return { success: false }
    }
    const allowOverride = user?.role === 'Admin' && payload.overrideBudget
    if (!validateBudget(payload.labId, payload.cost, allowOverride)) {
      toast.error('Budget Limit Exceeded. Cannot Add Equipment.')
      return { success: false, budgetError: true }
    }
    const nextId = `E${String(101 + state.equipment.length).padStart(3, '0')}`
    setState((prev) => ({
      ...prev,
      equipment: [
        {
          id: nextId,
          labId: payload.labId,
          name: payload.name,
          category: payload.category,
          cost: Number(payload.cost),
          status: 'Available',
          purchaseDate: payload.purchaseDate,
          warrantyUntil: payload.warrantyUntil || payload.purchaseDate,
          location: payload.location,
          manufacturer: payload.manufacturer,
          serialNo: payload.serialNo || `${payload.category.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-5)}`,
          lastMaintenance: payload.purchaseDate,
          nextMaintenance: payload.nextMaintenance || payload.purchaseDate,
          qrValue: `${nextId}|${payload.name}|${payload.labId}`,
        },
        ...prev.equipment,
      ],
    }))
    addActivity('Equipment added', `${payload.name} added with QR-enabled tracking.`, 'equipment')
    toast.success('Equipment created')
    return { success: true }
  }

  const updateEquipment = (id, payload, user) => {
    if (state.settings.semesterLocked && user?.role !== 'Admin') {
      toast.error('Action not allowed')
      return { success: false }
    }
    setState((prev) => ({
      ...prev,
      equipment: prev.equipment.map((item) => (item.id === id ? { ...item, ...payload, cost: Number(payload.cost || item.cost) } : item)),
    }))
    toast.success('Equipment updated')
    return { success: true }
  }

  const deleteEquipment = (id, user) => {
    if (state.settings.semesterLocked && user?.role !== 'Admin') {
      toast.error('Action not allowed')
      return { success: false }
    }
    const activeIssue = state.issueLogs.find((item) => item.equipmentId === id && !item.actualReturn)
    if (activeIssue) {
      toast.error('Action not allowed')
      return { success: false }
    }
    setState((prev) => ({
      ...prev,
      equipment: prev.equipment.filter((item) => item.id !== id),
    }))
    toast.success('Equipment removed')
    return { success: true }
  }

  const requestBorrow = ({ equipmentId, studentId, studentName, expectedReturn }) => {
    if (!equipmentId || !studentId || !expectedReturn) {
      toast.error('Invalid input')
      return { success: false }
    }
    const equipment = state.equipment.find((item) => item.id === equipmentId)
    if (!equipment || equipment.status !== 'Available') {
      toast.error('Action not allowed')
      return { success: false }
    }
    const nextId = `REQ${String(state.borrowRequests.length + 1).padStart(3, '0')}`
    setState((prev) => ({
      ...prev,
      borrowRequests: [
        {
          id: nextId,
          equipmentId,
          studentId,
          studentName,
          requestedOn: new Date().toISOString().slice(0, 10),
          expectedReturn,
          status: 'Pending',
        },
        ...prev.borrowRequests,
      ],
    }))
    addActivity('Borrow request submitted', `${studentName} requested ${equipment.name}.`, 'request')
    toast.success('Borrow request submitted')
    return { success: true }
  }

  const issueEquipment = ({ equipmentId, studentId, studentName, expectedReturn, viaQR = false, requestId }, user) => {
    if (!equipmentId || !studentId || !expectedReturn) {
      toast.error('Invalid input')
      return { success: false }
    }
    const equipment = state.equipment.find((item) => item.id === equipmentId)
    if (!equipment || equipment.status === 'Under Maintenance' || equipment.status === 'In Use') {
      toast.error('Action not allowed')
      return { success: false }
    }
    const duplicate = state.issueLogs.find((item) => item.equipmentId === equipmentId && !item.actualReturn)
    if (duplicate) {
      toast.error('Action not allowed')
      return { success: false }
    }
    const nextId = `ISS${String(state.issueLogs.length + 1).padStart(3, '0')}`
    setState((prev) => ({
      ...prev,
      equipment: prev.equipment.map((item) => (item.id === equipmentId ? { ...item, status: 'In Use' } : item)),
      issueLogs: [
        {
          id: nextId,
          equipmentId,
          studentId,
          studentName,
          labId: equipment.labId,
          issueDate: new Date().toISOString().slice(0, 10),
          expectedReturn,
          actualReturn: null,
        },
        ...prev.issueLogs,
      ],
      borrowRequests: prev.borrowRequests.map((item) => (item.id === requestId ? { ...item, status: 'Approved' } : item)),
    }))
    addActivity('Equipment issued', `${equipment.name} issued to ${studentName}${viaQR ? ' via QR scan' : ''}.`, 'issue')
    toast.success('Equipment issued successfully')
    return { success: true }
  }

  const returnEquipment = ({ issueId, equipmentId }, user) => {
    const issue = state.issueLogs.find((item) => item.id === issueId || item.equipmentId === equipmentId)
    if (!issue || issue.actualReturn) {
      toast.error('Action not allowed')
      return { success: false }
    }
    const equipment = state.equipment.find((item) => item.id === issue.equipmentId)
    setState((prev) => ({
      ...prev,
      issueLogs: prev.issueLogs.map((item) => (item.id === issue.id ? { ...item, actualReturn: new Date().toISOString().slice(0, 10) } : item)),
      equipment: prev.equipment.map((item) =>
        item.id === issue.equipmentId
          ? {
              ...item,
              status: 'Available',
            }
          : item
      ),
    }))
    addActivity('Equipment returned', `${equipment?.name || issue.equipmentId} returned successfully.`, 'return')
    toast.success('Equipment returned')
    return { success: true }
  }

  const addMaintenanceLog = (payload, user) => {
    const required = ['equipmentId', 'cost', 'date', 'vendor', 'remark']
    const hasEmpty = required.some((field) => !payload[field])
    if (hasEmpty) {
      toast.error('Invalid input')
      return { success: false }
    }
    if (state.settings.semesterLocked && user?.role !== 'Admin') {
      toast.error('Action not allowed')
      return { success: false }
    }
    const equipment = state.equipment.find((item) => item.id === payload.equipmentId)
    if (!equipment) {
      toast.error('Action not allowed')
      return { success: false }
    }
    if (!validateBudget(equipment.labId, payload.cost, user?.role === 'Admin' && payload.overrideBudget)) {
      toast.error('Action not allowed')
      return { success: false }
    }
    const nextId = `MNT${String(state.maintenanceLogs.length + 1).padStart(3, '0')}`
    setState((prev) => ({
      ...prev,
      maintenanceLogs: [
        {
          id: nextId,
          equipmentId: payload.equipmentId,
          labId: equipment.labId,
          cost: Number(payload.cost),
          date: payload.date,
          vendor: payload.vendor,
          remark: payload.remark,
          status: payload.status || 'Open',
        },
        ...prev.maintenanceLogs,
      ],
      equipment: prev.equipment.map((item) =>
        item.id === payload.equipmentId
          ? {
              ...item,
              status: payload.status === 'Closed' ? 'Available' : 'Under Maintenance',
              lastMaintenance: payload.date,
              nextMaintenance: payload.nextMaintenance || item.nextMaintenance,
            }
          : item
      ),
    }))
    addActivity('Maintenance logged', `${equipment.name} maintenance recorded.`, 'maintenance')
    toast.success('Maintenance saved')
    return { success: true }
  }

  const updateLabBudget = (labId, allocatedBudget) => {
    setState((prev) => ({
      ...prev,
      labs: prev.labs.map((item) => (item.id === labId ? { ...item, allocatedBudget: Number(allocatedBudget) } : item)),
    }))
    addActivity('Budget updated', `Allocated budget changed for ${labId}.`, 'budget')
    toast.success('Budget updated')
    return { success: true }
  }

  const toggleSemesterLock = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        semesterLocked: !prev.settings.semesterLocked,
      },
    }))
    toast.success('Semester lock updated')
  }

  const resetSystem = () => {
    localStorage.removeItem(storageKey)
    setState(getInitialState())
    toast.success('System reset to seeded state')
  }

  return (
    <AppContext.Provider
      value={{
        ...state,
        expenses,
        labsWithBudget,
        alerts,
        monthlyBorrowing,
        equipmentRisk,
        restockSuggestions,
        scopedData,
        addInventoryItem,
        updateInventoryItem,
        deleteInventoryItem,
        addEquipment,
        updateEquipment,
        deleteEquipment,
        requestBorrow,
        issueEquipment,
        returnEquipment,
        addMaintenanceLog,
        updateLabBudget,
        toggleSemesterLock,
        resetSystem,
        addActivity,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useAppData() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useAppData must be used within AppProvider')
  return context
}
