import express from "express";
import Employee from "../models/Employee.js";
import Department from "../models/Department.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all employees (optional ?department= filter)
router.get("/", protect, async (req, res) => {
  try {
    const filter = {};
    if (req.query.department) {
      filter.department = req.query.department;
    }

    const employees = await Employee.find(filter)
      .populate("department", "name description")
      .populate("user", "name email role isActive")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: employees.length,
      employees,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error fetching employees",
      error: error.message,
    });
  }
});

// Get single employee by ID
router.get("/:id", protect, async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate("department", "name description")
      .populate("user", "name email role isActive");

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    return res.status(200).json({ employee });
  } catch (error) {
    return res.status(500).json({
      message: "Error fetching employee",
      error: error.message,
    });
  }
});

// Create employee (Admin/HR only)
router.post("/", protect, authorize("Admin/HR"), async (req, res) => {
  try {
    const {
      employeeId,
      name,
      email,
      phone,
      department,
      designation,
      joiningDate,
      salary,
      status,
      user,
    } = req.body;

    if (
      !employeeId ||
      !name ||
      !email ||
      !phone ||
      !department ||
      !designation ||
      salary === undefined
    ) {
      return res.status(400).json({
        message:
          "employeeId, name, email, phone, department, designation, and salary are required",
      });
    }

    const deptExists = await Department.findById(department);
    if (!deptExists) {
      return res.status(404).json({
        message: "Referenced department not found",
      });
    }

    const duplicateEmployee = await Employee.findOne({
      $or: [
        { employeeId: employeeId.trim() },
        { email: email.toLowerCase().trim() },
      ],
    });

    if (duplicateEmployee) {
      return res.status(400).json({
        message: "Employee with this employeeId or email already exists",
      });
    }

    const employee = await Employee.create({
      employeeId: employeeId.trim(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      department,
      designation: designation.trim(),
      joiningDate: joiningDate || Date.now(),
      salary: Number(salary),
      status: status || "Active",
      user: user || null,
    });

    const populatedEmployee = await Employee.findById(employee._id)
      .populate("department", "name description")
      .populate("user", "name email role isActive");

    return res.status(201).json({
      message: "Employee created successfully",
      employee: populatedEmployee,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error creating employee",
      error: error.message,
    });
  }
});

// Update employee (Admin/HR or Manager)
router.put("/:id", protect, authorize("Admin/HR", "Manager"), async (req, res) => {
  try {
    const {
      name,
      phone,
      department,
      designation,
      joiningDate,
      salary,
      status,
      user,
    } = req.body;

    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    if (department) {
      const deptExists = await Department.findById(department);
      if (!deptExists) {
        return res.status(404).json({
          message: "Referenced department not found",
        });
      }
      employee.department = department;
    }

    if (name !== undefined && name.trim()) {
      employee.name = name.trim();
    }
    if (phone !== undefined && phone.trim()) {
      employee.phone = phone.trim();
    }
    if (designation !== undefined && designation.trim()) {
      employee.designation = designation.trim();
    }
    if (joiningDate !== undefined) {
      employee.joiningDate = joiningDate;
    }
    if (salary !== undefined) {
      employee.salary = Number(salary);
    }
    if (status !== undefined) {
      employee.status = status;
    }
    if (user !== undefined) {
      employee.user = user || null;
    }

    await employee.save();

    const updatedEmployee = await Employee.findById(employee._id)
      .populate("department", "name description")
      .populate("user", "name email role isActive");

    return res.status(200).json({
      message: "Employee updated successfully",
      employee: updatedEmployee,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error updating employee",
      error: error.message,
    });
  }
});

// Delete employee (Admin/HR only)
router.delete("/:id", protect, authorize("Admin/HR"), async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      message: "Employee deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error deleting employee",
      error: error.message,
    });
  }
});

export default router