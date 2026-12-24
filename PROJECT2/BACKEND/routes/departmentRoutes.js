import express from "express";
import Department from "../models/Department.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all departments
router.get("/", protect, async (req, res) => {
  try {
    const departments = await Department.find()
      .populate("manager", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: departments.length,
      departments,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error fetching departments",
      error: error.message,
    });
  }
});

// Create a department (Admin/HR only)
router.post("/", protect, authorize("Admin/HR"), async (req, res) => {
  try {
    const { name, description, manager } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Department name is required",
      });
    }

    const existingDept = await Department.findOne({
      name: new RegExp(`^${name.trim()}$`, "i"),
    });
    if (existingDept) {
      return res.status(400).json({
        message: "Department with this name already exists",
      });
    }

    const department = await Department.create({
      name: name.trim(),
      description: description ? description.trim() : "",
      manager: manager || null,
    });

    const populatedDept = await Department.findById(department._id).populate(
      "manager",
      "name email role"
    );

    return res.status(201).json({
      message: "Department created successfully",
      department: populatedDept,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error creating department",
      error: error.message,
    });
  }
});

// Update a department (Admin/HR or Manager)
router.put("/:id", protect, authorize("Admin/HR", "Manager"), async (req, res) => {
  try {
    const { name, description, manager, isActive } = req.body;

    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    if (name !== undefined && name.trim()) {
      department.name = name.trim();
    }
    if (description !== undefined) {
      department.description = description.trim();
    }
    if (manager !== undefined) {
      department.manager = manager || null;
    }
    if (typeof isActive === "boolean") {
      department.isActive = isActive;
    }

    await department.save();

    const updatedDept = await Department.findById(department._id).populate(
      "manager",
      "name email role"
    );

    return res.status(200).json({
      message: "Department updated successfully",
      department: updatedDept,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error updating department",
      error: error.message,
    });
  }
});

// Delete a department (Admin/HR only)
router.delete("/:id", protect, authorize("Admin/HR"), async (req, res) => {
  try {
    const department = await Department.findByIdAndDelete(req.params.id);
    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    return res.status(200).json({
      message: "Department deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error deleting department",
      error: error.message,
    });
  }
});

export default router;