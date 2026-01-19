import Department from '../models/department.model.js'

export async function getDepartments() {
  return await Department.find().select('name')
}
