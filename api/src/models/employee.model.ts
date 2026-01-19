import { Schema, model, Types } from 'mongoose'

const employeeSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    department: {
      type: Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    role: {
      type: String,
      default: 'EMPLOYEE',
    },
    // intentionally excluded fields like salary, password
  },
  { timestamps: true }
)

export default model('Employee', employeeSchema)
