import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

// Validation schema for user updates
const updateUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.string().nullable().optional(),
});

// GET /api/users - List all users
export async function GET() {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

// POST /api/users - Create a new user
export async function POST(request: NextRequest) {
  try {
    const { name, email } = await request.json();

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Name is required and must be a non-empty string' },
        { status: 400 }
      );
    }

    // Check if user with same name already exists
    const existingUser = await prisma.user.findFirst({
      where: { name: name.trim() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this name already exists' },
        { status: 409 }
      );
    }

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email?.trim() || null,
      },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}

// PUT /api/users - Update an existing user
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = updateUserSchema.parse(body);

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: validatedData.id },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if another user with the same name exists (excluding current user)
    const nameConflict = await prisma.user.findFirst({
      where: { 
        name: validatedData.name.trim(),
        id: { not: validatedData.id }
      },
    });

    if (nameConflict) {
      return NextResponse.json(
        { error: 'User with this name already exists' },
        { status: 409 }
      );
    }

    const user = await prisma.user.update({
      where: { id: validatedData.id },
      data: {
        name: validatedData.name.trim(),
        email: validatedData.email?.trim() || null,
      },
    });

    return NextResponse.json({ user });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error updating user:', error);
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}
