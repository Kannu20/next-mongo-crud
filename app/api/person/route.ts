
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Person from "@/models/person";

// GET 
export async function GET() {
  try {
    await connectDB();
    const people = await Person.find().sort({ createdAt: -1 });
    return NextResponse.json(people, { status: 200 });
  } catch (error) {
    console.error("GET /api/person error:", error);
    return NextResponse.json({ message: "Failed to fetch" }, { status: 500 });
  }
}

// POST
export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const { name } = body;

    if (!name?.trim()) {
      return NextResponse.json(
        { message: "Name is required" },
        { status: 400 }
      );
    }

    const newPerson = await Person.create({ name: name.trim() });
    return NextResponse.json(newPerson, { status: 201 });
  } catch (error) {
    console.error("POST /api/person error:", error);
    return NextResponse.json({ message: "Failed to create" }, { status: 500 });
  }
}

// PUT 
export async function PUT(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const { id, name } = body;

    if (!id) {
      return NextResponse.json(
        { message: "Id is required" },
        { status: 400 }
      );
    }

    if (!name?.trim()) {
      return NextResponse.json(
        { message: "Name required" },
        { status: 400 }
      );
    }

    const updated = await Person.findByIdAndUpdate(
      id,
      { name: name.trim() },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    return NextResponse.json(updated, { status: 200 });
  } catch (err) {
    console.error("PUT /api/person error:", err);
    return NextResponse.json(
      { message: "Update failed" },
      { status: 500 }
    );
  }
}

// DELETE 
export async function DELETE(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { message: "Id is required" },
        { status: 400 }
      );
    }

    const deleted = await Person.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Deleted" }, { status: 200 });
  } catch (err) {
    console.error("DELETE /api/person error:", err);
    return NextResponse.json(
      { message: "Delete failed" },
      { status: 500 }
    );
  }
}
