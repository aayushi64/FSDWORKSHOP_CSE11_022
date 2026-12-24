import express from "express";
import Leave from "../models/Leave.js";
import Employee from "../models/Employee.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

const calcDays = (start, end) => {
  const s = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
  const e = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
  return Math.floor((e - s) / 86400000) + 1;
};

router.post("/", protect, async (req, res) => {
  try {
    const { leaveType, startDate, endDate, totalDays, reason, employeeId } = req.body;

    if (!startDate || !endDate || !reason?.trim()) {
      return res.status(400).json({ message: "startDate, endDate, and reason are required" });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return res.status(400).json({ message: "Invalid startDate or endDate" });
    }

    const employee = employeeId
      ? await Employee.findById(employeeId)
      : (await Employee.findOne({ user: req.user._id })) ||
        (await Employee.findOne({ email: req.user.email?.toLowerCase() }));

    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    const days = totalDays !== undefined ? Number(totalDays) : calcDays(start, end);
    if (!days || days < 1) {
      return res.status(400).json({ message: "totalDays must be at least 1" });
    }

    const leave = await Leave.create({
      employee: employee._id,
      user: req.user._id,
      leaveType: leaveType || "Casual",
      startDate: start,
      endDate: end,
      totalDays: days,
      reason: reason.trim(),
      status: "Pending",
    });

    const populated = await Leave.findById(leave._id)
      .populate("employee", "employeeId name designation department")
      .populate("user", "name email role");

    res.status(201).json({ message: "Leave request submitted successfully", leave: populated });
  } catch (err) {
    res.status(500).json({ message: "Error submitting leave request", error: err.message });
  }
});

router.get("/", protect, async (req, res) => {
  try {
    const filter = ["Admin/HR", "Manager"].includes(req.user.role)
      ? {}
      : { user: req.user._id };

    if (req.query.status) filter.status = req.query.status;

    const leaves = await Leave.find(filter)
      .populate("employee", "employeeId name designation department")
      .populate("user", "name email role")
      .populate("reviewedBy", "name email role")
      .sort({ createdAt: -1 });

    res.json({ count: leaves.length, leaves });
  } catch (err) {
    res.status(500).json({ message: "Error fetching leave requests", error: err.message });
  }
});

router.put("/:id/status", protect, authorize("Admin/HR", "Manager"), async (req, res) => {
  try {
    const { status, reviewComment } = req.body;
    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "status must be 'Approved' or 'Rejected'" });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    leave.status = status;
    leave.reviewedBy = req.user._id;
    if (reviewComment !== undefined) leave.reviewComment = String(reviewComment).trim();
    await leave.save();

    const populated = await Leave.findById(leave._id)
      .populate("employee", "employeeId name designation department")
      .populate("user", "name email role")
      .populate("reviewedBy", "name email role");

    res.json({ message: `Leave request ${status.toLowerCase()} successfully`, leave: populated });
  } catch (err) {
    res.status(500).json({ message: "Error updating leave status", error: err.message });
  }
});

export default router;