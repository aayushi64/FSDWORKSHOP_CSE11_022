import express from "express";
import Attendance from "../models/Attendance.js";
import Employee from "../models/Employee.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

const getTodayDateString = () => {
  return new Date().toISOString().split("T")[0];
};

// Resolve target Employee record from body.employeeId or logged-in req.user
const resolveEmployee = async (req) => {
  const { employeeId } = req.body;

  if (employeeId) {
    return Employee.findById(employeeId);
  }

  let employee = await Employee.findOne({ user: req.user._id });
  if (!employee && req.user.email) {
    employee = await Employee.findOne({ email: req.user.email.toLowerCase() });
  }
  return employee;
};

// Check-in for today
router.post("/checkin", protect, async (req, res) => {
  try {
    const employee = await resolveEmployee(req);
    if (!employee) {
      return res.status(404).json({
        message:
          "Employee profile not found for this account. Pass employeeId or create an Employee profile first.",
      });
    }

    const today = req.body.date || getTodayDateString();

    const existingRecord = await Attendance.findOne({
      employee: employee._id,
      date: today,
    });

    if (existingRecord && existingRecord.checkInTime) {
      return res.status(400).json({
        message: `Already checked in for ${today}`,
        attendance: existingRecord,
      });
    }

    const now = new Date();
    const attendance = existingRecord
      ? await Attendance.findByIdAndUpdate(
          existingRecord._id,
          {
            checkInTime: now,
            status: "Present",
            notes: req.body.notes ? req.body.notes.trim() : existingRecord.notes,
          },
          { new: true }
        )
      : await Attendance.create({
          employee: employee._id,
          user: req.user._id,
          date: today,
          checkInTime: now,
          status: "Present",
          notes: req.body.notes ? req.body.notes.trim() : "",
        });

    const populated = await Attendance.findById(attendance._id)
      .populate("employee", "employeeId name designation")
      .populate("user", "name email role");

    return res.status(201).json({
      message: "Check-in recorded successfully",
      attendance: populated,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error recording check-in",
      error: error.message,
    });
  }
});

// Check-out for today and calculate workingHours
router.post("/checkout", protect, async (req, res) => {
  try {
    const employee = await resolveEmployee(req);
    if (!employee) {
      return res.status(404).json({
        message: "Employee profile not found for this account.",
      });
    }

    const today = req.body.date || getTodayDateString();

    const attendance = await Attendance.findOne({
      employee: employee._id,
      date: today,
    });

    if (!attendance || !attendance.checkInTime) {
      return res.status(400).json({
        message: `No check-in found for ${today}. Check in first.`,
      });
    }

    if (attendance.checkOutTime) {
      return res.status(400).json({
        message: `Already checked out for ${today}`,
        attendance,
      });
    }

    const checkOutTime = new Date();
    const diffMs = checkOutTime.getTime() - new Date(attendance.checkInTime).getTime();
    const rawHours = Math.max(0, diffMs / (1000 * 60 * 60));
    const workingHours = Number(rawHours.toFixed(2));

    attendance.checkOutTime = checkOutTime;
    attendance.workingHours = workingHours;
    if (attendance.status === "Present" && workingHours < 4) {
      attendance.status = "Half-Day";
    }
    if (req.body.notes !== undefined) {
      attendance.notes = String(req.body.notes).trim();
    }

    await attendance.save();

    const populated = await Attendance.findById(attendance._id)
      .populate("employee", "employeeId name designation")
      .populate("user", "name email role");

    return res.status(200).json({
      message: "Check-out recorded successfully",
      attendance: populated,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error recording check-out",
      error: error.message,
    });
  }
});

// Get attendance history / reports (?employeeId=, ?date=YYYY-MM-DD, ?month=YYYY-MM)
router.get("/", protect, async (req, res) => {
  try {
    const filter = {};
    const isElevated = ["Admin/HR", "Manager"].includes(req.user.role);

    if (!isElevated) {
      filter.user = req.user._id;
    } else if (req.query.employeeId) {
      filter.employee = req.query.employeeId;
    }

    if (req.query.date) {
      filter.date = req.query.date;
    } else if (req.query.month) {
      filter.date = new RegExp(`^${req.query.month}`);
    }

    const records = await Attendance.find(filter)
      .populate("employee", "employeeId name designation department")
      .populate("user", "name email role")
      .sort({ date: -1, createdAt: -1 });

    return res.status(200).json({
      count: records.length,
      attendance: records,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error fetching attendance records",
      error: error.message,
    });
  }
});

export default router;