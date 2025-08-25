const mongoose = require('mongoose');

const LeaveSchema = new mongoose.Schema({
  emp: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  date: { type: Date, required: true },
  reason: { type: String, required: true },
  grant: { type: String, enum: ['yes', 'no'], default: 'no' }
});

const Leaves = mongoose.model('Leave', LeaveSchema, "leaves"); //MODEL

module.exports = Leaves;