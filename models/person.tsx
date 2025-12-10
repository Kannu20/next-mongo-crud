// models/person.tsx
import mongoose from "mongoose";

const personSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

// Prevent model overwrite in dev mode
export default mongoose.models.Person || mongoose.model("Person", personSchema);
