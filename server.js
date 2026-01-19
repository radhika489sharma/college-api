import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";

const app = express();
app.use(cors());
app.use(express.json());


let classrooms = [];

app.get("/", (req, res) => {
  res.json({ message: "Exam Seat Planner API is running ✅" });
});

app.post("/api/classrooms", (req, res) => {
  const { capacity, floorNo, nearWashroom, roomId } = req.body;

  if (!capacity || capacity <= 0) {
    return res.status(400).json({ error: "Capacity must be greater than 0" });
  }
  if (floorNo === undefined || floorNo < 0) {
    return res.status(400).json({ error: "Floor number must be 0 or more" });
  }

  const newRoom = {
    roomId: roomId?.trim() || uuidv4().slice(0, 8),
    capacity: Number(capacity),
    floorNo: Number(floorNo),
    nearWashroom: Boolean(nearWashroom),
  };

  classrooms.push(newRoom);
  res.status(201).json(newRoom);
});


app.get("/api/classrooms", (req, res) => {
  res.json(classrooms);
});


app.post("/api/allocate", (req, res) => {
  const { totalStudents } = req.body;

  if (!totalStudents || totalStudents <= 0) {
    return res.status(400).json({ error: "Total students must be > 0" });
  }

  
  const sorted = [...classrooms].sort((a, b) => {
    if (a.floorNo !== b.floorNo) return a.floorNo - b.floorNo;
    return b.capacity - a.capacity;
  });

  const totalCapacity = sorted.reduce((sum, r) => sum + r.capacity, 0);
  if (totalCapacity < totalStudents) {
    return res.status(400).json({ error: "Not enough seats available" });
  }

  let remaining = totalStudents;
  const allocated = [];

  for (const room of sorted) {
    if (remaining <= 0) break;
    const used = Math.min(room.capacity, remaining);
    allocated.push({
      ...room,
      seatsAllocated: used,
      seatsEmpty: room.capacity - used,
    });
    remaining -= used;
  }

  res.json({
    totalStudents,
    roomsUsed: allocated.length,
    allocated,
  });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
