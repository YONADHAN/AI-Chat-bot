import Employee from '../models/employee.model.js'

export async function getAllEmployees() {
  // Limit to 50 to prevent context overflow
  return await Employee.find().limit(50).populate('department').select('name email department')
}
